import { LEXICON, type VagueTermDef } from "./lexicon";
import { escapeRegExp } from "./normalize";
import { isSchedulingTalk } from "./segment";
import type { Span } from "./extract";

export interface VagueHit {
  term: string;
  def: VagueTermDef;
  span: Span;
}

export function findVagueTerms(text: string): VagueHit[] {
  const hits: VagueHit[] = [];
  const seen = new Set<string>();
  for (const def of LEXICON.vagueTerms) {
    for (const term of def.terms) {
      const re = new RegExp(`\\b${escapeRegExp(term)}\\b`, "gi");
      let m: RegExpExecArray | null;
      while ((m = re.exec(text)) !== null) {
        const key = `${term}:${m.index}`;
        if (seen.has(key)) continue;
        // "Call me tomorrow" is scheduling talk, not a delivery deadline.
        if (def.id === "vague.relative" && isSchedulingTalk(text, m.index, m.index + m[0].length)) {
          continue;
        }
        seen.add(key);
        hits.push({
          term: m[0],
          def,
          span: { start: m.index, end: m.index + m[0].length },
        });
      }
    }
  }
  // Overlapping hits (a short term inside a longer one, e.g. "jaldi" inside
  // "jaldi chahiye") would ask the same question twice: longest span wins.
  const byLength = [...hits].sort(
    (a, b) => b.span.end - b.span.start - (a.span.end - a.span.start) || a.span.start - b.span.start,
  );
  const kept: VagueHit[] = [];
  for (const h of byLength) {
    if (!kept.some((k) => h.span.start < k.span.end && k.span.start < h.span.end)) kept.push(h);
  }
  return kept.sort((a, b) => a.span.start - b.span.start);
}

