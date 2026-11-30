import { useState, useEffect } from "react";
import { Terminal, Trash2, Loader2, FileInput } from "lucide-react";

export default function OutputTerminal({
  output,
  isError,
  isRunning,
  onClear,
  customInput,
  onCustomInputChange,
}) {
  const [activeTab, setActiveTab] = useState("output");

  // Run dabate hi automatically Output tab par switch ho jao
  useEffect(() => {
    if (isRunning) {
      setActiveTab("output");
    }
  }, [isRunning]);

  return (
    <div className="h-48 sm:h-52 border-t border-zinc-800 bg-zinc-950 flex flex-col shrink-0">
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

          {isRunning && (
            <span className="inline-flex items-center gap-1 text-xs text-indigo-400 ml-2">
              <Loader2 className="w-3 h-3 animate-spin" />
              Running...
            </span>
          )}
        </div>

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
      </div>

      {/* Terminal Body */}
      {activeTab === "output" ? (
        <div className="flex-1 p-4 overflow-y-auto font-mono text-xs sm:text-sm">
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
      ) : (
        <textarea
          value={customInput}
          onChange={(e) => onCustomInputChange(e.target.value)}
          placeholder="Enter custom input (stdin) here... e.g.&#10;5&#10;10 20 30 40 50"
          className="flex-1 w-full p-3 bg-zinc-950 font-mono text-xs sm:text-sm text-zinc-200 placeholder-zinc-600 resize-none focus:outline-none"
        />
      )}
    </div>
  );
}