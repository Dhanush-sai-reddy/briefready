import { LEXICON } from "../../engine/lexicon";
import type { BriefItem } from "../../engine/types";
import { provenanceChip, type ChallengeView } from "../honestyUi";
import { labelChip, labelText } from "./chips";

export function TreeNode({
  item,
  onAccept,
  highlighted = false,
  active = false,
  tabbable = false,
  onSelect,
  challenge = null,
  onChallenge,
  onRestore,
}: {
  item: BriefItem;
  onAccept: (id: string) => void;
  highlighted?: boolean;
  active?: boolean;
  /** Roving tabindex: exactly one tree node is reachable by Tab at a time. */
  tabbable?: boolean;
  onSelect?: (id: string) => void;
  /** Preview of a challenge result for this item; the live brief is never mutated. */
  challenge?: { itemId: string; view: ChallengeView } | null;
  onChallenge?: (id: string) => void;
  onRestore?: () => void;
}) {
  const conflicted = item.conflictsWith.length > 0;
  const verified = item.label === "confirmed" && Boolean(item.quote);
  const chip = provenanceChip(item);
  const preview = challenge?.itemId === item.id ? challenge.view : null;
  return (
    <div
      id={`node-${item.id}`}
      data-node-id={item.id}
      tabIndex={tabbable ? 0 : -1}
      onClick={() => onSelect?.(item.id)}
      className={`cursor-pointer rounded-[3px] border bg-white p-3 transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
        conflicted ? "border-rose-300" : "border-slate-200"
      } ${highlighted ? "ring-2 ring-sky-400" : ""} ${active ? "ring-2 ring-sky-600" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-[3px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${labelChip(item.label)}`}>
          {labelText(item.label)}
        </span>
        <span className="font-medium text-stone-900">{item.title}</span>
        {verified && <span className="font-mono text-[11px] text-emerald-800">✓ quote verified</span>}
        {chip && (
          <span
            className={`rounded-[3px] border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${
              chip.tone === "reply"
                ? "border-stone-900 bg-white text-stone-900"
                : "border-dashed border-stone-500 bg-white text-stone-700"
            }`}
            title={chip.detail}
          >
            {chip.label}
            {chip.detail ? ` - ${chip.detail.slice(0, 16).replace("T", " ")}` : ""}
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-slate-600">{item.detail}</p>
      {item.quote && (
        <blockquote className="mt-2 border-l-2 border-stone-900 pl-2 font-mono text-[13px] leading-relaxed text-stone-700">
          &ldquo;{item.quote.text}&rdquo;{" "}
          <span className="text-[11px] text-stone-600">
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
      <p className="mt-1 text-xs text-slate-600">Why: {item.reason}</p>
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
        <p className="mt-1 text-xs text-slate-600">Depends on: {item.dependsOn.join(", ")}</p>
      )}
      {item.label !== "confirmed" && (
        <button
          type="button"
          onClick={() => onAccept(item.id)}
          className="mt-2 rounded-[3px] border border-slate-300 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
        >
          Accept as confirmed
        </button>
      )}
      {chip && onChallenge && (
        <button
          type="button"
          onClick={() => onChallenge(item.id)}
          className="mt-2 ml-2 rounded-[3px] border border-slate-300 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
        >
          Challenge this label
        </button>
      )}
      {preview && (
        <div className="mt-2 rounded-[3px] border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
          <p className="font-medium">
            {preview.headline} &mdash; {preview.labelChange}
          </p>
          {preview.quote && (
            <p className="mt-1">
              <s>&ldquo;{preview.quote}&rdquo;</s> removed
            </p>
          )}
          <p className="mt-1 text-amber-800">{preview.detail}</p>
          {onRestore && (
            <button
              type="button"
              onClick={onRestore}
              className="mt-1 rounded-[3px] border border-amber-400 px-2 py-0.5 text-amber-900 hover:bg-amber-100"
            >
              Restore (brief unchanged)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
