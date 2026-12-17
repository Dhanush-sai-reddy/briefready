import { useState } from "react";
import type { Question } from "../../engine/types";

function copy(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  return Promise.reject(new Error("clipboard unavailable"));
}

export function QuestionPack({ questions }: { questions: Question[] }) {
  const [copied, setCopied] = useState<string>();
  if (questions.length === 0) {
    return <p className="text-sm text-slate-500">No questions - nothing is unresolved.</p>;
  }
  return (
    <ol className="space-y-2">
      {questions.map((q) => (
        <li key={q.id} className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white p-3">
          <span className="mt-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-600">
            P{q.priority}
          </span>
          <div className="flex-1">
            <p className="text-sm text-slate-800">{q.text}</p>
            <p className="mt-1 text-xs text-slate-400">
              {q.source} - unblocks {q.unblocks.length} item(s)
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              copy(q.text).then(
                () => setCopied(q.id),
                () => setCopied(undefined),
              )
            }
            className="rounded border border-slate-300 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
          >
            {copied === q.id ? "Copied" : "Copy"}
          </button>
        </li>
      ))}
    </ol>
  );
}
