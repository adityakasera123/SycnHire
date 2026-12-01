import { useState, useEffect } from "react";
import {
  Terminal,
  Trash2,
  Loader2,
  FileInput,
  Lock,
  Plus,
  Play,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../utils/api";

export default function OutputTerminal({
  output,
  isError,
  isRunning,
  onClear,
  customInput,
  onCustomInputChange,
  isHost,
  roomId,
  language,
  code,
}) {
  const [activeTab, setActiveTab] = useState("output");

  // Hidden Test Cases states (Host only)
  const [testCases, setTestCases] = useState([]);
  const [newInput, setNewInput] = useState("");
  const [newExpected, setNewExpected] = useState("");
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResults, setSubmitResults] = useState(null);

  // Normal Run dabate hi Output tab par switch ho jao
 useEffect(() => {
    if (isRunning) {
      setActiveTab("output");
      setSubmitResults(null);
    }
  }, [isRunning]);

  // Host ke liye saved hidden test cases fetch karo
  useEffect(() => {
    if (!isHost || !roomId) return;
    const fetchTestCases = async () => {
      try {
        const { data } = await api.get(`/rooms/${roomId}/testcases`);
        setTestCases(data.hiddenTestCases || []);
      } catch (err) {
        console.error("Failed to load test cases:", err.message);
      }
    };
    fetchTestCases();
  }, [isHost, roomId]);

  const saveTestCases = async (updatedList) => {
    try {
      const { data } = await api.patch(`/rooms/${roomId}/testcases`, {
        hiddenTestCases: updatedList,
      });
      setTestCases(data.hiddenTestCases);
    } catch (err) {
      toast.error("Failed to save test case");
    }
  };

  const handleAddTestCase = async (e) => {
    e.preventDefault();
    if (!newExpected.trim()) {
      toast.error("Expected output is required");
      return;
    }
    const updated = [
      ...testCases,
      { input: newInput, expectedOutput: newExpected },
    ];
    await saveTestCases(updated);
    setNewInput("");
    setNewExpected("");
    setTestResults(null);
    toast.success("Hidden test case added");
  };

  const handleDeleteTestCase = async (index) => {
    const updated = testCases.filter((_, i) => i !== index);
    await saveTestCases(updated);
    setTestResults(null);
  };

  const handleRunHiddenTests = async () => {
    if (!code?.trim()) return toast.error("Editor is empty");
    if (testCases.length === 0) return toast.error("Add at least one test case");

    setIsRunningTests(true);
    setTestResults(null);

    try {
      const { data } = await api.post("/code/run-tests", {
        roomId,
        language,
        code,
      });
      setTestResults(data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to run tests");
    } finally {
      setIsRunningTests(false);
    }
  };
const handleCandidateSubmit = async () => {
    if (!code?.trim()) return toast.error("Editor is empty");
    onClear();
    setIsSubmitting(true);
    setSubmitResults(null);
    setActiveTab("output");

    try {
      const { data } = await api.post("/code/submit", {
        roomId,
        language,
        code,
      });
      setSubmitResults(data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Submission failed");
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="h-56 sm:h-60 border-t border-zinc-800 bg-zinc-950 flex flex-col shrink-0">
      {/* Terminal Header with Tabs */}
      <div className="h-9 px-3 border-b border-zinc-800/80 bg-zinc-900/60 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab("output")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition ${
              activeTab === "output"
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-indigo-400" />
            Output
          </button>

          <button
            onClick={() => setActiveTab("input")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition ${
              activeTab === "input"
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <FileInput className="w-3.5 h-3.5 text-emerald-400" />
            Custom Input
            {customInput.trim() && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            )}
          </button>

          {isHost && (
            <button
              onClick={() => setActiveTab("hidden")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition ${
                activeTab === "hidden"
                  ? "bg-zinc-800 text-amber-300"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Lock className="w-3 h-3 text-amber-400" />
              Hidden Tests ({testCases.length})
            </button>
          )}

          {isRunning && (
            <span className="inline-flex items-center gap-1 text-xs text-indigo-400 ml-2">
              <Loader2 className="w-3 h-3 animate-spin" />
              Running...
            </span>
          )}
        </div>

        {/* Right Header Actions */}
        {!isHost && (
          <button
            onClick={handleCandidateSubmit}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-[11px] font-medium text-white transition disabled:opacity-40"
          >
            {isSubmitting ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <CheckCircle2 className="w-3 h-3" />
            )}
            Submit
          </button>
        )}
        {activeTab === "output" && output && (
          <button
            onClick={onClear}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        )}

        {activeTab === "input" && customInput && (
          <button
            onClick={() => onCustomInputChange("")}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        )}

        {activeTab === "hidden" && isHost && (
          <button
            onClick={handleRunHiddenTests}
            disabled={isRunningTests || testCases.length === 0}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-[11px] font-medium text-white transition disabled:opacity-40"
          >
            {isRunningTests ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Play className="w-3 h-3 fill-current" />
            )}
            Run Hidden Tests
          </button>
        )}
      </div>

      {/* TAB 1: OUTPUT */}
      {activeTab === "output" && (
        <div className="flex-1 p-4 overflow-y-auto font-mono text-xs sm:text-sm">
            {!isHost && submitResults && (
            <div className="mb-3 space-y-2 font-sans">
              <div
                className={`px-3 py-2 rounded-lg border font-medium ${
                  submitResults.passedCount === submitResults.totalCount
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : "bg-red-500/10 border-red-500/30 text-red-400"
                }`}
              >
                Submission Result: {submitResults.passedCount} /{" "}
                {submitResults.totalCount} Hidden Test Cases Passed
              </div>
              <div className="flex flex-wrap gap-2">
                {submitResults.results.map((r) => (
                  <span
                    key={r.index}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border ${
                      r.passed
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                        : "bg-red-500/10 border-red-500/20 text-red-400"
                    }`}
                  >
                    {r.passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5" />
                    )}
                    Test Case #{r.index}: {r.passed ? "Passed" : "Failed"}
                  </span>
                ))}
              </div>
            </div>
          )}
          {output ? (
            <pre
              className={`whitespace-pre-wrap break-words ${
                isError ? "text-red-400" : "text-zinc-200"
              }`}
            >
              {output}
            </pre>
          ) : (
            <p className="text-zinc-600 italic">
              Click "Run" to execute your code and see the output here...
            </p>
          )}
        </div>
      )}

      {/* TAB 2: CUSTOM INPUT */}
      {activeTab === "input" && (
        <textarea
          value={customInput}
          onChange={(e) => onCustomInputChange(e.target.value)}
          placeholder="Enter custom input (stdin) here... e.g.&#10;5&#10;10 20 30 40 50"
          className="flex-1 w-full p-3 bg-zinc-950 font-mono text-xs sm:text-sm text-zinc-200 placeholder-zinc-600 resize-none focus:outline-none"
        />
      )}

      {/* TAB 3: HIDDEN TEST CASES (Host Only) */}
      {activeTab === "hidden" && isHost && (
        <div className="flex-1 p-3 overflow-y-auto space-y-3 text-xs">
          {/* Add New Test Case Form */}
          <form
            onSubmit={handleAddTestCase}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start"
          >
            <textarea
              rows={1}
              value={newInput}
              onChange={(e) => setNewInput(e.target.value)}
              placeholder="Input (stdin) — optional"
              className="sm:col-span-5 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 font-mono text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500 resize-none"
            />
            <textarea
              rows={1}
              value={newExpected}
              onChange={(e) => setNewExpected(e.target.value)}
              placeholder="Expected Output *"
              className="sm:col-span-5 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 font-mono text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500 resize-none"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </form>

          {/* Summary Banner after running tests */}
          {testResults && (
            <div
              className={`px-3 py-2 rounded-lg border font-medium flex items-center justify-between ${
                testResults.passedCount === testResults.totalCount
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  : "bg-red-500/10 border-red-500/30 text-red-400"
              }`}
            >
              <span>
                Result: {testResults.passedCount} / {testResults.totalCount}{" "}
                Passed
              </span>
            </div>
          )}

          {/* Test Cases List */}
          {testCases.length === 0 ? (
            <p className="text-zinc-500 italic text-center py-4">
              No hidden test cases yet. Add one above — only you can see them.
            </p>
          ) : (
            <div className="space-y-2">
              {testCases.map((tc, idx) => {
                const res = testResults?.results?.[idx];
                return (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-zinc-900/70 border border-zinc-800 flex items-start justify-between gap-3"
                  >
                    <div className="flex-1 font-mono space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-400 font-sans font-semibold">
                          Case #{idx + 1}
                        </span>
                        {res &&
                          (res.passed ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-sans text-[11px]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Passed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-red-400 font-sans text-[11px]">
                              <XCircle className="w-3.5 h-3.5" />
                              Failed
                            </span>
                          ))}
                      </div>

                      <div className="text-zinc-400 truncate">
                        <span className="text-zinc-500">In:</span>{" "}
                        {tc.input || "(empty)"}
                      </div>
                      <div className="text-zinc-300 truncate">
                        <span className="text-zinc-500">Exp:</span>{" "}
                        {tc.expectedOutput}
                      </div>

                      {res && !res.passed && (
                        <div className="text-red-400 truncate">
                          <span className="text-zinc-500">Got:</span>{" "}
                          {res.actualOutput || "(no output)"}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleDeleteTestCase(idx)}
                      className="p-1 text-zinc-500 hover:text-red-400 transition"
                      title="Delete Test Case"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}