import { LEXICON } from "../../engine/lexicon";
import type { BriefItem } from "../../engine/types";
import { labelChip, labelText } from "./chips";

export function TreeNode({
  item,
  onAccept,
  highlighted = false,
  active = false,
  onSelect,
}: {
  item: BriefItem;
  onAccept: (id: string) => void;
  highlighted?: boolean;
  active?: boolean;
  onSelect?: (id: string) => void;
}) {
  const conflicted = item.conflictsWith.length > 0;
  const verified = item.label === "confirmed" && Boolean(item.quote);
  return (
    <div
      id={`node-${item.id}`}
      onClick={() => onSelect?.(item.id)}
      className={`cursor-pointer rounded-lg border bg-white p-3 transition-shadow ${
        conflicted ? "border-rose-300" : "border-slate-200"
      } ${highlighted ? "ring-2 ring-sky-400" : ""} ${active ? "ring-2 ring-sky-600" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${labelChip(item.label)}`}>
          {labelText(item.label)}
        </span>
        <span className="font-medium text-slate-800">{item.title}</span>
        {verified && <span className="text-xs text-emerald-700">quote verified</span>}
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
      {item.quoteSpans && item.quoteSpans.length > 1 && (
        <p className="mt-1 text-xs text-amber-700">
          Appears {item.quoteSpans.length} times:{" "}
          {item.quoteSpans.map((s) => `[${s.start}-${s.end}]`).join(", ")}
        </p>
      )}
      <p className="mt-1 text-xs text-slate-500">Why: {item.reason}</p>
      {item.vagueTerms.length > 0 && (
        <ul className="mt-1 space-y-0.5 text-xs text-amber-700">
          {item.vagueTerms.map((t) => {
            const def = LEXICON.vagueTerms.find((v) =>
              v.terms.some((x) => x.toLowerCase() === t.toLowerCase()),
            );
            return (
              <li key={t}>
                Vague: <b>{t}</b>
                {def ? ` - suggest: ${def.replacement}` : ""}
              </li>
            );
          })}
        </ul>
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
