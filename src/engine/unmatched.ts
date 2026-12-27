import { segment } from "./segment";
import type { BriefItem, UnmatchedClause } from "./types";

function overlaps(a: { start: number; end: number }, b: { start: number; end: number }): boolean {
  return a.start < b.end && b.start < a.end;
}

/**
 * P1-A2: every sentence/clause with no item quote and no surfaced vague term
 * stays visible as an unmatched clause instead of being silently dropped.
 * Pure; offsets index the (PII-masked) request the user sees.
 */
export function findUnmatchedClauses(request: string, items: BriefItem[]): UnmatchedClause[] {
  if (request.trim().length === 0) return [];
  const spans = items.flatMap((i) =>
    [i.quote, ...(i.quoteSpans ?? [])].filter(
      (q): q is { text: string; start: number; end: number } => Boolean(q),
    ),
  );
  const vague = new Set(
    items.flatMap((i) => i.vagueTerms.map((t) => t.toLowerCase())).filter((t) => t.length > 0),
  );
  const out: UnmatchedClause[] = [];
  let n = 0;
  for (const s of segment(request)) {
    if (!/[A-Za-z0-9\u0900-\u097F]/.test(s.text)) continue;
    if (spans.some((q) => overlaps(s, q))) continue;
    const lower = s.text.toLowerCase();
    let vagueHit = false;
    for (const term of vague) {
      if (lower.includes(term)) {
        vagueHit = true;
        break;
      }
    }
    if (vagueHit) continue;
    n += 1;
    out.push({ id: `unmatched.${n}`, text: s.text, start: s.start, end: s.end });
  }
  return out;
}
