import type { BriefItem } from "../../engine/types";
import { mentionedSlots, type MentionStatus } from "../mentioned";

const STATUS_TEXT: Record<MentionStatus, string> = {
  mentioned: "Mentioned",
  vague: "Mentioned, vaguely",
  "not-mentioned": "Not mentioned",
  assumed: "Assumed by you",
};

const STATUS_CLASS: Record<MentionStatus, string> = {
  mentioned: "border-emerald-700 bg-white text-emerald-900",
  vague: "border-amber-700 bg-white text-amber-900",
  "not-mentioned": "border-rose-700 bg-white text-rose-900",
  assumed: "border-dashed border-stone-700 bg-white text-stone-800",
};

/**
 * Plain-words checklist: for each thing a quote depends on, did the client
 * mention it? Clicking a row jumps to the tree node (same pin behaviour as
 * the source panel).
 */
export function MentionedPanel({
  items,
  accepted,
  onSelect,
}: {
  items: BriefItem[];
  accepted: string[];
  onSelect?: (id: string) => void;
}) {
  const slots = mentionedSlots(items, accepted);
  return (
    <section className="mb-3 rounded-[3px] border border-stone-300 bg-white p-3">
      <h2 className="text-sm font-semibold text-stone-900">
        Did the client mention it?
      </h2>
      <ul className="mt-2 divide-y divide-stone-200">
        {slots.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              disabled={!s.itemId}
              onClick={() => s.itemId && onSelect?.(s.itemId)}
              className="flex w-full items-center gap-2 py-1.5 text-left text-sm disabled:cursor-default"
            >
              <span
                className={`rounded-[3px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${STATUS_CLASS[s.status]}`}
              >
                {STATUS_TEXT[s.status]}
              </span>
              <span className="font-medium text-stone-800">{s.label}</span>
              {s.evidence && (
                <span className="truncate font-mono text-xs text-stone-500">
                  “{s.evidence.length > 48 ? s.evidence.slice(0, 48) + "…" : s.evidence}”
                </span>
              )}
              {s.status === "not-mentioned" && (
                <span className="text-xs text-stone-400">— never stated in the request</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
