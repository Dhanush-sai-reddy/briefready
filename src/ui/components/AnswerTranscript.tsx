import type { TranscriptRow } from "../honestyUi";

/** The answers the client gave, oldest first. Proof that a label is not a guess. */
export function AnswerTranscript({ rows }: { rows: TranscriptRow[] }) {
  if (rows.length === 0) return null;
  return (
    <div className="mt-3 rounded-[3px] border border-indigo-200 bg-indigo-50 p-3">
      <h3 className="text-sm font-semibold text-indigo-900">
        Answers from the client ({rows.length})
      </h3>
      <ol className="mt-2 space-y-1">
        {rows.map((r) => (
          <li key={`${r.questionId}-${r.evidence.start}`} className="text-xs text-indigo-900">
            <span className="font-medium">&ldquo;{r.option}&rdquo;</span>
            <span className="text-indigo-700"> - {r.questionId}</span>
            {r.at && (
              <span className="text-indigo-600"> - {r.at.slice(0, 16).replace("T", " ")}</span>
            )}
            {r.itemIds.length > 0 && (
              <span className="text-indigo-700"> - set {r.itemIds.join(", ")} to Confirmed</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
