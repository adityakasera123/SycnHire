import Room from "../models/Room.js";

const roomParticipants = new Map();
const saveTimers = new Map();
const disconnectTimers = new Map();

export const setupSocket = (io) => {
  const waitingCandidates = {};

  io.on("connection", (socket) => {
    // 1. JOIN ROOM
    socket.on("join-room", ({ roomId, name, role }) => {
      socket.join(roomId);
      socket.data = { roomId, name, role };

      const userKey = `${roomId}:${name}:${role}`;
      const isReconnect = disconnectTimers.has(userKey);

      // Agar 3 sec ke andar reconnect hua (refresh), toh leave timer cancel kar do
      if (isReconnect) {
        clearTimeout(disconnectTimers.get(userKey));
        disconnectTimers.delete(userKey);
      }

      if (!roomParticipants.has(roomId)) {
        roomParticipants.set(roomId, new Map());
      }
      roomParticipants.get(roomId).set(socket.id, { name, role });

      const participants = Array.from(roomParticipants.get(roomId).values());
      io.to(roomId).emit("participants-update", participants);

      // Sirf tab notify karo jab genuinely naya join ho (refresh par nahi)
      if (!isReconnect) {
        socket.to(roomId).emit("user-joined", { name, role });
      }
    });

    // 2. LIVE CODE SYNC + AUTO-SAVE
    socket.on("code-change", ({ roomId, code }) => {
      socket.to(roomId).emit("code-update", code);

      if (saveTimers.has(roomId)) {
        clearTimeout(saveTimers.get(roomId));
      }

      const timer = setTimeout(async () => {
        try {
          await Room.findOneAndUpdate({ roomId }, { code });
        } catch (err) {
          console.error("Auto-save error:", err.message);
        }
      }, 1500);

      saveTimers.set(roomId, timer);
    });

    // 3. LIVE LANGUAGE SYNC
    socket.on("language-change", async ({ roomId, language }) => {
      socket.to(roomId).emit("language-update", language);
      try {
        await Room.findOneAndUpdate({ roomId }, { language });
      } catch (err) {
        console.error("Language save error:", err.message);
      }
    });

    // 4. LIVE CODE OUTPUT SYNC
    socket.on("code-output", ({ roomId, output, isError }) => {
      socket.to(roomId).emit("output-update", { output, isError });
    });

    // 5. LIVE CHAT MESSAGE (Live sync + MongoDB save)
    socket.on(
      "send-message",
      async ({ roomId, message, senderName, senderRole }) => {
        const msgData = {
          id: Date.now() + Math.random(),
          message,
          senderName,
          senderRole,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        io.to(roomId).emit("receive-message", msgData);

        try {
          await Room.findOneAndUpdate(
            { roomId },
            { $push: { messages: msgData } }
          );
        } catch (err) {
          console.error("Chat save error:", err.message);
        }
      }
    );

    // 6. WEBRTC AUDIO/VIDEO SIGNALING
    socket.on("webrtc-ready", ({ roomId }) => {
      socket.to(roomId).emit("webrtc-ready");
    });

    socket.on("webrtc-offer", ({ roomId, offer }) => {
      socket.to(roomId).emit("webrtc-offer", { offer });
    });

    socket.on("webrtc-answer", ({ roomId, answer }) => {
      socket.to(roomId).emit("webrtc-answer", { answer });
    });

    socket.on("webrtc-ice-candidate", ({ roomId, candidate }) => {
      socket.to(roomId).emit("webrtc-ice-candidate", { candidate });
    });

    socket.on("webrtc-leave", ({ roomId }) => {
      socket.to(roomId).emit("webrtc-leave");
    });

    // 7. WAITING ROOM (ADMIT / DENY)
    socket.on("request-join", ({ roomId, name }) => {
      if (!waitingCandidates[roomId]) {
        waitingCandidates[roomId] = [];
      }
      waitingCandidates[roomId] = waitingCandidates[roomId].filter(
        (c) => c.socketId !== socket.id
      );
      waitingCandidates[roomId].push({ socketId: socket.id, name });

      io.to(roomId).emit("waiting-list-update", waitingCandidates[roomId]);
    });

    socket.on("get-waiting-list", ({ roomId }) => {
      socket.emit("waiting-list-update", waitingCandidates[roomId] || []);
    });

    socket.on("admit-candidate", ({ roomId, candidateSocketId }) => {
      if (waitingCandidates[roomId]) {
        waitingCandidates[roomId] = waitingCandidates[roomId].filter(
          (c) => c.socketId !== candidateSocketId
        );
        io.to(roomId).emit("waiting-list-update", waitingCandidates[roomId]);
      }
      io.to(candidateSocketId).emit("join-approved");
    });

    socket.on("deny-candidate", ({ roomId, candidateSocketId }) => {
      if (waitingCandidates[roomId]) {
        waitingCandidates[roomId] = waitingCandidates[roomId].filter(
          (c) => c.socketId !== candidateSocketId
        );
        io.to(roomId).emit("waiting-list-update", waitingCandidates[roomId]);
      }
      io.to(candidateSocketId).emit("join-denied");
    });

    // END INTERVIEW & LOCK SESSION
    socket.on("end-interview", async ({ roomId }) => {
      try {
        await Room.findOneAndUpdate({ roomId }, { status: "ended" });
        io.to(roomId).emit("interview-ended");
      } catch (err) {
        console.error("End interview error:", err.message);
      }
    });
    // LIVE PROBLEM STATEMENT UPDATE
    // LIVE MULTI-QUESTION QUEUE UPDATE
    socket.on("update-problem", async ({ roomId, problems = [] }) => {
      try {
        const firstProblem = problems[0] || {};
        const problemStatement = firstProblem.statement || "";
        const sampleInput = firstProblem.sampleInput || "";
        const sampleOutput = firstProblem.sampleOutput || "";

        await Room.findOneAndUpdate(
          { roomId },
          {
            problems,
            problemStatement,
            sampleInput,
            sampleOutput,
          }
        );

        io.to(roomId).emit("problem-updated", {
          problems,
          problemStatement,
          sampleInput,
          sampleOutput,
        });
      } catch (err) {
        console.error("Update problem error:", err.message);
      }
    });
    // 8. DISCONNECT (Waiting cleanup + 3-second grace period)
    socket.on("disconnect", () => {
      // Waiting list se cleanup (agar candidate lobby se hi chala gaya)
      for (const rId in waitingCandidates) {
        const before = waitingCandidates[rId].length;
        waitingCandidates[rId] = waitingCandidates[rId].filter(
          (c) => c.socketId !== socket.id
        );
        if (waitingCandidates[rId].length !== before) {
          io.to(rId).emit("waiting-list-update", waitingCandidates[rId]);
        }
      }

      const { roomId, name, role } = socket.data || {};
      if (!roomId || !roomParticipants.has(roomId)) return;

      const roomMap = roomParticipants.get(roomId);
      roomMap.delete(socket.id);

      if (roomMap.size === 0) {
        roomParticipants.delete(roomId);
      } else {
        const participants = Array.from(roomMap.values());
        io.to(roomId).emit("participants-update", participants);
      }

      const userKey = `${roomId}:${name}:${role}`;
      const timer = setTimeout(() => {
        disconnectTimers.delete(userKey);
        socket.to(roomId).emit("user-left", { name, role });
      }, 3000);

      disconnectTimers.set(userKey, timer);
    });
  });
};