import { useState, useEffect } from "react";
import { FileText, X, Pencil, Check } from "lucide-react";

export default function ProblemPanel({
  title,
  problemStatement = "",
  sampleInput = "",
  sampleOutput = "",
  onClose,
  isHost = false,
  isReadOnly = false,
  onSaveProblem,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftStatement, setDraftStatement] = useState(problemStatement);
  const [draftInput, setDraftInput] = useState(sampleInput);
  const [draftOutput, setDraftOutput] = useState(sampleOutput);

  useEffect(() => {
    if (!isEditing) {
      setDraftStatement(problemStatement || "");
      setDraftInput(sampleInput || "");
      setDraftOutput(sampleOutput || "");
    }
  }, [problemStatement, sampleInput, sampleOutput, isEditing]);

  const handleStartEdit = () => {
    setDraftStatement(problemStatement || "");
    setDraftInput(sampleInput || "");
    setDraftOutput(sampleOutput || "");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraftStatement(problemStatement || "");
    setDraftInput(sampleInput || "");
    setDraftOutput(sampleOutput || "");
    setIsEditing(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSaveProblem?.({
      problemStatement: draftStatement,
      sampleInput: draftInput,
      sampleOutput: draftOutput,
    });
    setIsEditing(false);
  };

  const hasContent = Boolean(
    problemStatement?.trim() || sampleInput?.trim() || sampleOutput?.trim()
  );

  return (
    <aside className="w-80 lg:w-96 border-r border-zinc-800 bg-zinc-900/60 flex flex-col shrink-0 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-200 truncate">
            Problem Statement
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isHost && !isReadOnly && !isEditing && (
            <button
              onClick={handleStartEdit}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-zinc-800 hover:bg-indigo-600/20 text-zinc-300 hover:text-indigo-300 border border-zinc-700/70 hover:border-indigo-500/40 text-[11px] font-medium transition"
              title="Edit Problem Live"
            >
              <Pencil className="w-3 h-3" />
              Edit
            </button>
          )}

          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              title="Hide Problem Panel"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      {isEditing ? (
        <form
          onSubmit={handleSave}
          className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col"
        >
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400 mb-1.5">
              Description
            </label>
            <textarea
              rows={7}
              value={draftStatement}
              onChange={(e) => setDraftStatement(e.target.value)}
              placeholder="Write or paste the coding problem statement here..."
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 resize-y leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400 mb-1.5">
              Sample Input
            </label>
            <textarea
              rows={3}
              value={draftInput}
              onChange={(e) => setDraftInput(e.target.value)}
              placeholder="e.g. [2, 7, 11, 15], target = 9"
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 resize-y"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400 mb-1.5">
              Sample Output
            </label>
            <textarea
              rows={3}
              value={draftOutput}
              onChange={(e) => setDraftOutput(e.target.value)}
              placeholder="e.g. [0, 1]"
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-emerald-300 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 resize-y"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800/80">
            <button
              type="button"
              onClick={handleCancel}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white transition"
            >
              <Check className="w-3.5 h-3.5" />
              Save & Sync
            </button>
          </div>
        </form>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {title && (
            <div>
              <h3 className="text-sm font-semibold text-white">{title}</h3>
            </div>
          )}

          {!hasContent ? (
            <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 p-5 text-center space-y-3">
              <p className="text-xs text-zinc-400 leading-relaxed">
                No problem statement added to this room yet.
              </p>
              {isHost && !isReadOnly && (
                <button
                  onClick={handleStartEdit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white transition"
                >
                  <Pencil className="w-3 h-3" />
                  Add Problem
                </button>
              )}
            </div>
          ) : (
            <>
              {problemStatement && (
                <div className="text-xs sm:text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                  {problemStatement}
                </div>
              )}

              {sampleInput && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    Sample Input
                  </p>
                  <pre className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-200 whitespace-pre-wrap overflow-x-auto">
                    {sampleInput}
                  </pre>
                </div>
              )}

              {sampleOutput && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    Sample Output
                  </p>
                  <pre className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-emerald-300 whitespace-pre-wrap overflow-x-auto">
                    {sampleOutput}
                  </pre>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </aside>
  );
}