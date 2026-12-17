import type { BriefItem } from "../../engine/types";
import { labelChip, labelText } from "./chips";

export function TreeNode({ item, onAccept }: { item: BriefItem; onAccept: (id: string) => void }) {
  const conflicted = item.conflictsWith.length > 0;
  return (
    <div className={`rounded-lg border bg-white p-3 ${conflicted ? "border-rose-300" : "border-slate-200"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${labelChip(item.label)}`}>
          {labelText(item.label)}
        </span>
        <span className="font-medium text-slate-800">{item.title}</span>
      </div>
      <p className="mt-1 text-sm text-slate-600">{item.detail}</p>
      {item.quote && (
        <blockquote className="mt-2 border-l-2 border-slate-300 pl-2 text-sm italic text-slate-500">
          &ldquo;{item.quote.text}&rdquo;{" "}
          <span className="text-xs not-italic text-slate-400">
            [{item.quote.start}-{item.quote.end}]
          </span>
        </blockquote>
      )}
      <p className="mt-1 text-xs text-slate-500">Why: {item.reason}</p>
      {item.vagueTerms.length > 0 && (
        <p className="mt-1 text-xs text-amber-700">Vague: {item.vagueTerms.join(", ")}</p>
      )}
      {conflicted && (
        <p className="mt-1 text-xs text-rose-700">Conflicts with: {item.conflictsWith.join(", ")}</p>
      )}
      {item.dependsOn.length > 0 && (
        <p className="mt-1 text-xs text-slate-500">Depends on: {item.dependsOn.join(", ")}</p>
      )}
      {item.label !== "confirmed" && (
        <button
          type="button"
          onClick={() => onAccept(item.id)}
          className="mt-2 rounded border border-slate-300 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
        >
          Accept as confirmed
        </button>
      )}
    </div>
  );
}
