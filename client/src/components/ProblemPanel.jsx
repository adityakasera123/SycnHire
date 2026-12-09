import { useState, useMemo } from "react";
import { FileText, X, Pencil, Check, Plus, Trash2 } from "lucide-react";

export default function ProblemPanel({
  title,
  problems = [],
  problemStatement = "",
  sampleInput = "",
  sampleOutput = "",
  onClose,
  isHost = false,
  isReadOnly = false,
  onSaveProblem,
}) {
  // Backward compatibility: agar purane room mein sirf problemStatement hai toh Q1 bana lo
  const normalizedProblems = useMemo(() => {
    if (Array.isArray(problems) && problems.length > 0) {
      return problems;
    }
    if (
      problemStatement?.trim() ||
      sampleInput?.trim() ||
      sampleOutput?.trim()
    ) {
      return [
        {
          id: "legacy-1",
          title: "Question 1",
          statement: problemStatement || "",
          sampleInput: sampleInput || "",
          sampleOutput: sampleOutput || "",
        },
      ];
    }
    return [];
  }, [problems, problemStatement, sampleInput, sampleOutput]);

  // Kis question ko edit kar rahe hain ("new" = naya question add ho raha hai)
  const [editingId, setEditingId] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftStatement, setDraftStatement] = useState("");
  const [draftInput, setDraftInput] = useState("");
  const [draftOutput, setDraftOutput] = useState("");

  const canManage = isHost && !isReadOnly;

  const handleOpenAdd = () => {
    const nextNum = normalizedProblems.length + 1;
    setEditingId("new");
    setDraftTitle(`Question ${nextNum}`);
    setDraftStatement("");
    setDraftInput("");
    setDraftOutput("");
  };

  const handleOpenEdit = (item, idx) => {
    setEditingId(item.id);
    setDraftTitle(item.title || `Question ${idx + 1}`);
    setDraftStatement(item.statement || "");
    setDraftInput(item.sampleInput || "");
    setDraftOutput(item.sampleOutput || "");
  };

  const handleCancelForm = () => {
    setEditingId(null);
    setDraftTitle("");
    setDraftStatement("");
    setDraftInput("");
    setDraftOutput("");
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    if (!draftStatement.trim() && !draftTitle.trim()) return;

    let updatedList;
    if (editingId === "new") {
      const newItem = {
        id: `q-${Date.now()}`,
        title: draftTitle.trim() || `Question ${normalizedProblems.length + 1}`,
        statement: draftStatement,
        sampleInput: draftInput,
        sampleOutput: draftOutput,
      };
      updatedList = [...normalizedProblems, newItem];
    } else {
      updatedList = normalizedProblems.map((q, idx) =>
        q.id === editingId
          ? {
              ...q,
              title: draftTitle.trim() || `Question ${idx + 1}`,
              statement: draftStatement,
              sampleInput: draftInput,
              sampleOutput: draftOutput,
            }
          : q
      );
    }

    onSaveProblem?.(updatedList);
    handleCancelForm();
  };

  const handleRemoveQuestion = (idToRemove) => {
    const updatedList = normalizedProblems.filter((q) => q.id !== idToRemove);
    if (editingId === idToRemove) {
      handleCancelForm();
    }
    onSaveProblem?.(updatedList);
  };

  const renderForm = (submitLabel) => (
    <form
      onSubmit={handleSaveForm}
      className="p-3.5 rounded-xl bg-zinc-950 border border-indigo-500/40 space-y-3"
    >
      <div>
        <label className="block text-[10px] font-medium uppercase tracking-wider text-zinc-400 mb-1">
          Question Title
        </label>
        <input
          type="text"
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder="e.g. Question 1: Two Sum"
          className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div>
        <label className="block text-[10px] font-medium uppercase tracking-wider text-zinc-400 mb-1">
          Problem Statement
        </label>
        <textarea
          rows={5}
          value={draftStatement}
          onChange={(e) => setDraftStatement(e.target.value)}
          placeholder="Write or paste the problem statement here..."
          className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 resize-y leading-relaxed"
          required
        />
      </div>

      <div>
        <label className="block text-[10px] font-medium uppercase tracking-wider text-zinc-400 mb-1">
          Sample Input
        </label>
        <textarea
          rows={2}
          value={draftInput}
          onChange={(e) => setDraftInput(e.target.value)}
          placeholder="e.g. [2, 7, 11, 15], target = 9"
          className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 font-mono text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 resize-y"
        />
      </div>

      <div>
        <label className="block text-[10px] font-medium uppercase tracking-wider text-zinc-400 mb-1">
          Sample Output
        </label>
        <textarea
          rows={2}
          value={draftOutput}
          onChange={(e) => setDraftOutput(e.target.value)}
          placeholder="e.g. [0, 1]"
          className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 font-mono text-xs text-emerald-300 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 resize-y"
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={handleCancelForm}
          className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-300 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white transition"
        >
          <Check className="w-3.5 h-3.5" />
          {submitLabel}
        </button>
      </div>
    </form>
  );

  return (
    <aside className="w-80 lg:w-96 border-r border-zinc-800 bg-zinc-900/60 flex flex-col shrink-0 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-200 truncate">
            Problems ({normalizedProblems.length})
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {canManage && editingId !== "new" && (
            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-medium transition"
              title="Add New Question"
            >
              <Plus className="w-3 h-3" />
              Add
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
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {title && (
          <div className="pb-2 border-b border-zinc-800/80">
            <p className="text-[11px] text-zinc-500 uppercase tracking-wider">
              Session
            </p>
            <h3 className="text-sm font-semibold text-white mt-0.5">{title}</h3>
          </div>
        )}

        {/* Empty State */}
        {normalizedProblems.length === 0 && editingId !== "new" && (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 p-5 text-center space-y-3">
            <p className="text-xs text-zinc-400 leading-relaxed">
              No questions added to this session yet.
            </p>
            {canManage && (
              <button
                onClick={handleOpenAdd}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add First Question
              </button>
            )}
          </div>
        )}

        {/* Existing Questions List */}
        {normalizedProblems.map((item, index) => (
          <div key={item.id}>
            {editingId === item.id ? (
              renderForm("Save & Sync")
            ) : (
              <div className="rounded-xl bg-zinc-950/90 border border-zinc-800 p-4 space-y-3">
                {/* Question Card Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-mono text-[11px] font-semibold shrink-0">
                      Q{index + 1}
                    </span>
                    <h4 className="text-xs sm:text-sm font-semibold text-zinc-100 truncate">
                      {item.title || `Question ${index + 1}`}
                    </h4>
                  </div>

                  {canManage && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleOpenEdit(item, index)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-300 hover:bg-zinc-800 transition"
                        title="Edit Question"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleRemoveQuestion(item.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition"
                        title="Remove Question"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Statement */}
                {item.statement && (
                  <p className="text-xs sm:text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                    {item.statement}
                  </p>
                )}

                {/* Sample Input */}
                {item.sampleInput && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                      Sample Input
                    </p>
                    <pre className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800/80 font-mono text-xs text-zinc-200 whitespace-pre-wrap overflow-x-auto">
                      {item.sampleInput}
                    </pre>
                  </div>
                )}

                {/* Sample Output */}
                {item.sampleOutput && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                      Sample Output
                    </p>
                    <pre className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800/80 font-mono text-xs text-emerald-300 whitespace-pre-wrap overflow-x-auto">
                      {item.sampleOutput}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {/* New Question Form (Bottom par khulega) */}
        {canManage && editingId === "new" && renderForm("Add & Sync")}

        {/* Bottom "+ Add Another Question" Button */}
        {canManage &&
          normalizedProblems.length > 0 &&
          editingId !== "new" && (
            <button
              onClick={handleOpenAdd}
              className="w-full py-2.5 rounded-xl border border-dashed border-zinc-700 hover:border-indigo-500/60 bg-zinc-950/40 hover:bg-indigo-500/5 text-xs font-medium text-zinc-300 hover:text-indigo-300 inline-flex items-center justify-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Another Question
            </button>
          )}
      </div>
    </aside>
  );
}