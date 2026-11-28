import { useState, useEffect, useRef } from "react";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  User,
} from "lucide-react";
import toast from "react-hot-toast";

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

export default function VideoCall({ socket, roomId }) {
  const [inCall, setInCall] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [remoteConnected, setRemoteConnected] = useState(false);
  const [peerInCall, setPeerInCall] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const peerRef = useRef(null);

  const createPeerConnection = () => {
    const pc = new RTCPeerConnection(ICE_SERVERS);

    // Apna audio/video stream peer ko bhejo
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current);
      });
    }

    // Doosre user ka stream aaye toh remote video mein dikhao
    pc.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
        setRemoteConnected(true);
      }
    };

    // Network path (ICE candidates) exchange karo
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket?.emit("webrtc-ice-candidate", {
          roomId,
          candidate: event.candidate,
        });
      }
    };

    peerRef.current = pc;
    return pc;
  };

  // Call start / join karna
  const startCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      setInCall(true);
      setPeerInCall(false);
      setMicOn(true);
      setCamOn(true);

      // Thoda wait taaki <video> DOM mein render ho jaye
      setTimeout(() => {
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      }, 100);

      socket?.emit("webrtc-ready", { roomId });
    } catch (err) {
      toast.error("Camera/Mic permission denied or not found");
    }
  };

  // Call end karna
  const endCall = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    if (peerRef.current) {
      peerRef.current.close();
      peerRef.current = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
    setInCall(false);
    setRemoteConnected(false);
    socket?.emit("webrtc-leave", { roomId });
  };

  // Mic Mute / Unmute
  const toggleMic = () => {
    if (!localStreamRef.current) return;
    const audioTrack = localStreamRef.current.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setMicOn(audioTrack.enabled);
    }
  };

  // Camera On / Off
  const toggleCam = () => {
    if (!localStreamRef.current) return;
    const videoTrack = localStreamRef.current.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setCamOn(videoTrack.enabled);
    }
  };

  // Socket WebRTC Signaling Listeners
  useEffect(() => {
    if (!socket) return;

    // Jab doosra user call join kare, offer bana kar bhejo
    const handleReady = async () => {
      if (!localStreamRef.current) {
        setPeerInCall(true);
        toast("Incoming Audio/Video Call! Click Join to connect.", {
          icon: "📞",
          duration: 5000,
        });
        return;
      }
      const pc = createPeerConnection();
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit("webrtc-offer", { roomId, offer });
    };

    // Jab offer aaye, answer bana kar wapas bhejo
    const handleOffer = async ({ offer }) => {
      if (!localStreamRef.current) return;
      const pc = createPeerConnection();
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("webrtc-answer", { roomId, answer });
    };

    // Jab answer aaye, connection complete karo
    const handleAnswer = async ({ answer }) => {
      if (!peerRef.current) return;
      await peerRef.current.setRemoteDescription(
        new RTCSessionDescription(answer)
      );
    };

    const handleIceCandidate = async ({ candidate }) => {
      if (!peerRef.current || !candidate) return;
      try {
        await peerRef.current.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.error("ICE error:", err);
      }
    };

    const handlePeerLeave = () => {
      if (peerRef.current) {
        peerRef.current.close();
        peerRef.current = null;
      }
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = null;
      }
      setRemoteConnected(false);
      setPeerInCall(false);
      toast("Other participant left the call", { icon: "📵" });
    };

    socket.on("webrtc-ready", handleReady);
    socket.on("webrtc-offer", handleOffer);
    socket.on("webrtc-answer", handleAnswer);
    socket.on("webrtc-ice-candidate", handleIceCandidate);
    socket.on("webrtc-leave", handlePeerLeave);

    return () => {
      socket.off("webrtc-ready", handleReady);
      socket.off("webrtc-offer", handleOffer);
      socket.off("webrtc-answer", handleAnswer);
      socket.off("webrtc-ice-candidate", handleIceCandidate);
      socket.off("webrtc-leave", handlePeerLeave);
    };
  }, [socket, roomId]);

  // Component unmount par camera/mic band kar do
  useEffect(() => {
    return () => {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (peerRef.current) {
        peerRef.current.close();
      }
    };
  }, []);

  // Call start nahi hui toh compact Join Call bar dikhao
 // Call start nahi hui toh Join button ya Incoming Call banner dikhao
  if (!inCall) {
    return (
      <div className="p-3 border-b border-zinc-800 bg-zinc-900/80 shrink-0">
        {peerInCall ? (
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Call is active — waiting for you</span>
            </div>
            <button
              onClick={startCall}
              className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Accept & Join Call
            </button>
          </div>
        ) : (
          <button
            onClick={startCall}
            className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white transition"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            Join Audio / Video Call
          </button>
        )}
      </div>
    );
  }

  // Active Call UI
  return (
    <div className="p-2.5 border-b border-zinc-800 bg-zinc-950 shrink-0 space-y-2">
      {/* Remote Video (Main) + Local Video (Picture-in-Picture) */}
      <div className="relative h-40 w-full rounded-xl bg-zinc-900 overflow-hidden border border-zinc-800">
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className={`w-full h-full object-cover ${
            remoteConnected ? "block" : "hidden"
          }`}
        />
        {!remoteConnected && (
          <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 gap-1.5">
            <User className="w-6 h-6" />
            <span className="text-[11px]">Waiting for other participant...</span>
          </div>
        )}

        {/* Local Self-View (Bottom Right Corner) */}
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="absolute bottom-2 right-2 w-20 h-14 rounded-lg object-cover border border-zinc-700 bg-zinc-800 shadow-lg"
        />
      </div>

      {/* Controls: Mic, Camera, End Call */}
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={toggleMic}
          className={`p-2 rounded-lg transition ${
            micOn
              ? "bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
              : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
          }`}
          title={micOn ? "Mute Mic" : "Unmute Mic"}
        >
          {micOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={toggleCam}
          className={`p-2 rounded-lg transition ${
            camOn
              ? "bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
              : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
          }`}
          title={camOn ? "Turn Off Camera" : "Turn On Camera"}
        >
          {camOn ? (
            <Video className="w-3.5 h-3.5" />
          ) : (
            <VideoOff className="w-3.5 h-3.5" />
          )}
        </button>

        <button
          onClick={endCall}
          className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-medium inline-flex items-center gap-1.5 transition"
          title="Leave Call"
        >
          <PhoneOff className="w-3.5 h-3.5" />
          End
        </button>
      </div>
    </div>
  );
}