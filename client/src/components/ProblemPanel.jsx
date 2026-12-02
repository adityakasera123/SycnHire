import { FileText, X } from "lucide-react";

export default function ProblemPanel({
  title,
  problemStatement,
  sampleInput,
  sampleOutput,
  onClose,
}) {
  return (
    <aside className="w-full lg:w-80 xl:w-96 border-b lg:border-b-0 lg:border-r border-zinc-800 bg-zinc-950 flex flex-col shrink-0 max-h-64 lg:max-h-full">
      {/* Header */}
      <div className="h-10 px-4 border-b border-zinc-800 bg-zinc-900/60 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
          <FileText className="w-3.5 h-3.5 text-indigo-400" />
          Problem Statement
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition"
          title="Hide Problem Panel"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 text-sm text-zinc-300">
        {title && (
          <h2 className="text-base font-semibold text-zinc-100">{title}</h2>
        )}

        {problemStatement ? (
          <div className="whitespace-pre-wrap leading-relaxed text-zinc-300 text-xs sm:text-sm">
            {problemStatement}
          </div>
        ) : (
          <p className="text-zinc-500 italic text-xs">
            No problem statement added for this room.
          </p>
        )}

        {(sampleInput || sampleOutput) && (
          <div className="space-y-3 pt-2 border-t border-zinc-800/80">
            {sampleInput && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  Sample Input
                </p>
                <pre className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 font-mono text-xs text-emerald-300 whitespace-pre-wrap">
                  {sampleInput}
                </pre>
              </div>
            )}

            {sampleOutput && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  Sample Output
                </p>
                <pre className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 font-mono text-xs text-indigo-300 whitespace-pre-wrap">
                  {sampleOutput}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}