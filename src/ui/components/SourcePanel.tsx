import type { BriefItem } from "../../engine/types";

interface Span {
  start: number;
  end: number;
  item: BriefItem;
}

interface Piece {
  start: number;
  end: number;
  item?: BriefItem;
}

function color(label: BriefItem["label"]): string {
  if (label === "confirmed") return "bg-emerald-100";
  if (label === "unclear") return "bg-amber-100";
  return "bg-rose-100";
}

export function SourcePanel({
  request,
  items,
  activeId,
  onSelect,
}: {
  request: string;
  items: BriefItem[];
  activeId?: string;
  onSelect: (id: string) => void;
}) {
  const quoteItems = items
    .filter((i) => i.quote)
    .sort(
      (a, b) =>
        a.quote!.start - b.quote!.start ||
        b.quote!.end - b.quote!.start - (a.quote!.end - a.quote!.start),
    );

  const spans: Span[] = [];
  for (const item of quoteItems) {
    const q = item.quote!;
    if (spans.some((s) => q.start < s.end && s.start < q.end)) continue;
    spans.push({ start: q.start, end: q.end, item });
  }
  spans.sort((a, b) => a.start - b.start);

  const pieces: Piece[] = [];
  let cursor = 0;
  for (const s of spans) {
    if (s.start > cursor) pieces.push({ start: cursor, end: s.start });
    pieces.push(s);
    cursor = s.end;
  }
  if (cursor < request.length) pieces.push({ start: cursor, end: request.length });

  return (
    <section className="rounded-[3px] border border-slate-200 bg-white p-3">
      <h2 className="text-sm font-semibold text-slate-700">
        Original request{" "}
        <span className="font-normal text-slate-400">- click a quoted span to pin its item</span>
      </h2>
      <p className="mt-2 whitespace-pre-wrap font-mono text-sm leading-relaxed text-slate-700">
        {pieces.map((p, idx) =>
          p.item ? (
            <mark
              key={idx}
              onClick={() => onSelect(p.item!.id)}
              title={`${p.item!.id} (${p.item!.label})`}
              className={`cursor-pointer rounded-[3px] px-0.5 ${color(p.item!.label)} ${
                activeId === p.item!.id ? "ring-2 ring-sky-500" : ""
              }`}
            >
              {request.slice(p.start, p.end)}
            </mark>
          ) : (
            <span key={idx}>{request.slice(p.start, p.end)}</span>
          ),
        )}
      </p>
      <p className="mt-2 text-xs text-slate-400">
        <span className="rounded-[3px] bg-emerald-100 px-1">confirmed</span>{" "}
        <span className="rounded-[3px] bg-amber-100 px-1">unclear</span> - every highlight is a verbatim quote at its exact offsets.
      </p>
    </section>
  );
}
