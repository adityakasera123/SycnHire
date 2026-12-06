import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Copy,
  Code2,
  MessageSquare,
  FileText,
  Lock,
  Clock,
  Terminal,
  Printer,
  ShieldCheck,
  User,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../utils/api";

export default function RoomReport() {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const { data } = await api.get(`/rooms/${roomId}`);
        setRoom(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load interview report");
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [roomId]);

  const handleCopyCode = () => {
    if (!room?.code) return;
    navigator.clipboard.writeText(room.code);
    setCopied(true);
    toast.success("Final code copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400 text-sm gap-3">
        <div className="w-4 h-4 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        Generating interview report...
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
        <div className="max-w-md w-full p-8 rounded-2xl bg-zinc-900 border border-zinc-800 text-center">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-white mt-4">
            {error || "Report not found"}
          </h2>
          <button
            onClick={() => navigate("/dashboard")}
            className="mt-6 px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-medium text-white transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const codeLines = (room.code || "").split("\n");
  const messages = room.messages || [];
  const isEnded = room.status === "ended";
  const formattedDate = room.updatedAt
    ? new Date(room.updatedAt).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "N/A";

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Top Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/80 sticky top-0 z-20 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/dashboard")}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
              <Terminal className="w-4 h-4 text-white" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-lg font-semibold text-white">
                  {room.title}
                </h1>
                {isEnded ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    <Lock className="w-3 h-3" />
                    Completed & Locked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <Clock className="w-3 h-3" />
                    Active Session
                  </span>
                )}
              </div>
              <p className="text-xs font-mono text-zinc-400 mt-0.5">
                Room ID: {room.roomId} • Last Updated: {formattedDate}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 border border-zinc-700 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>

            <button
              onClick={() => navigate(`/room/${room.roomId}`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white transition"
            >
              Open Workspace
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Quick Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <p className="text-xs text-zinc-400">Language</p>
            <p className="text-sm sm:text-base font-semibold text-indigo-400 uppercase mt-1 flex items-center gap-1.5">
              <Code2 className="w-4 h-4" />
              {room.language || "javascript"}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <p className="text-xs text-zinc-400">Lines of Code</p>
            <p className="text-sm sm:text-base font-semibold text-zinc-100 mt-1">
              {codeLines.length} lines
            </p>
          </div>

          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <p className="text-xs text-zinc-400">Chat Messages</p>
            <p className="text-sm sm:text-base font-semibold text-zinc-100 mt-1">
              {messages.length} messages
            </p>
          </div>

          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <p className="text-xs text-zinc-400">Host</p>
            <p className="text-sm sm:text-base font-semibold text-zinc-100 mt-1 truncate">
              {room.host?.name || "Interviewer"}
            </p>
          </div>
        </div>

        {/* Two-Column Split: Code & Problem (Left) | Chat & Notes (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns */}
          <div className="lg:col-span-2 space-y-6">
            {/* Problem Statement Card (if exists) */}
            {room.problemStatement && (
              <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  Problem Statement
                </div>
                <p className="text-xs sm:text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                  {room.problemStatement}
                </p>

                {(room.sampleInput || room.sampleOutput) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {room.sampleInput && (
                      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                        <p className="text-[11px] font-medium text-zinc-400 uppercase mb-1">
                          Sample Input
                        </p>
                        <pre className="text-xs font-mono text-zinc-200 whitespace-pre-wrap">
                          {room.sampleInput}
                        </pre>
                      </div>
                    )}
                    {room.sampleOutput && (
                      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                        <p className="text-[11px] font-medium text-zinc-400 uppercase mb-1">
                          Sample Output
                        </p>
                        <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap">
                          {room.sampleOutput}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Final Submitted Code */}
            <section className="rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-emerald-400" />
                  <h2 className="text-sm font-semibold text-zinc-100">
                    Final Submitted Code
                  </h2>
                </div>

                <button
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 transition"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Code
                    </>
                  )}
                </button>
              </div>

              <div className="bg-zinc-950 p-4 overflow-x-auto max-h-[520px] overflow-y-auto">
                <table className="w-full border-collapse font-mono text-xs sm:text-sm">
                  <tbody>
                    {codeLines.map((line, index) => (
                      <tr key={index} className="hover:bg-zinc-900/60">
                        <td className="select-none pr-4 text-right text-zinc-600 w-10 align-top">
                          {index + 1}
                        </td>
                        <td className="text-zinc-200 whitespace-pre">
                          {line || " "}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Right Column: Private Notes & Chat Log */}
          <div className="space-y-6">
            {/* Interviewer Notes (if saved in room) */}
            {room.notes && (
              <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
                  <ShieldCheck className="w-4 h-4" />
                  Interviewer Notes
                </div>
                <p className="text-xs sm:text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed bg-zinc-950 p-3.5 rounded-xl border border-zinc-800">
                  {room.notes}
                </p>
              </section>
            )}

            {/* Chat Transcript */}
            <section className="rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden flex flex-col max-h-[600px]">
              <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-indigo-400" />
                  <h2 className="text-sm font-semibold text-zinc-100">
                    Chat Transcript
                  </h2>
                </div>
                <span className="text-xs text-zinc-500">{messages.length}</span>
              </div>

              <div className="p-4 space-y-3 overflow-y-auto flex-1">
                {messages.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-8">
                    No chat messages recorded in this session.
                  </p>
                ) : (
                  messages.map((msg, idx) => {
                    const isInterviewer = msg.senderRole === "Interviewer";
                    return (
                      <div
                        key={msg.id || idx}
                        className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-200">
                            {isInterviewer ? (
                              <ShieldCheck className="w-3 h-3 text-indigo-400" />
                            ) : (
                              <User className="w-3 h-3 text-emerald-400" />
                            )}
                            {msg.senderName}
                          </span>
                          <span className="text-[10px] text-zinc-500">
                            {msg.timestamp}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed break-words">
                          {msg.message}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}