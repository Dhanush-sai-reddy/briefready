import { useState } from "react";
import type { Question } from "../../engine/types";

function copy(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  return Promise.reject(new Error("clipboard unavailable"));
}

const SOURCE_TAG: Record<Question["source"], string> = {
  contradiction: "border-rose-700 bg-white text-rose-900",
  "vague-term": "border-amber-700 bg-white text-amber-900",
  missing: "border-stone-400 bg-white text-stone-700",
};

export function QuestionPack({
  questions,
  onHover,
  onAnswer,
}: {
  questions: Question[];
  onHover?: (ids: string[]) => void;
  /** Record a client answer for this question. The chip is the answer. */
  onAnswer?: (questionId: string, option: string) => void;
}) {
  const [copied, setCopied] = useState<string>();
  if (questions.length === 0) {
    return <p className="text-sm text-slate-500">No questions - nothing is unresolved.</p>;
  }
  return (
    <ol className="space-y-3">
      {questions.map((q) => (
        <li
          key={q.id}
          onMouseEnter={() => onHover?.(q.unblocks)}
          onMouseLeave={() => onHover?.([])}
          onFocus={() => onHover?.(q.unblocks)}
          onBlur={() => onHover?.([])}
          className="rounded-[3px] border border-slate-200 bg-white p-3 hover:border-sky-300"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-[3px] bg-slate-800 px-2 py-0.5 text-xs text-white">
              Unblocks {q.priority} item{q.priority === 1 ? "" : "s"}
            </span>
            <span className={`rounded-[3px] border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${SOURCE_TAG[q.source]}`}>{q.source}</span>
            <button
              type="button"
              onClick={() =>
                copy(q.text).then(
                  () => setCopied(q.id),
                  () => setCopied(undefined),
                )
              }
              className="ml-auto rounded-[3px] border border-slate-300 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
            >
              {copied === q.id ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-2 text-sm text-slate-800">{q.text}</p>
          <p className="mt-1 text-xs text-slate-500">Why: {q.why}</p>
          {q.options.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              <span className="text-xs text-slate-400">Suggested answers:</span>
              {q.options.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => (onAnswer ? onAnswer(q.id, o) : copy(o))}
                  className="rounded-[3px] border border-slate-300 bg-slate-50 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-100"
                  title={onAnswer ? "Record this as the client's answer" : "Copy this answer"}
                >
                  {o}
                </button>
              ))}
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
