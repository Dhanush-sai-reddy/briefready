import { LEXICON } from "./lexicon";
import { segment, segmentAt } from "./segment";
import type { ItemKind, Segment } from "./types";

export interface Span {
  start: number;
  end: number;
}

export interface Candidate {
  id: string;
  kind: ItemKind;
  title: string;
  span: Span;
  evidence: string;
  negative?: boolean;
  approx?: boolean;
  meta?: Record<string, string>;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matches(text: string, source: string): { start: number; end: number; text: string }[] {
  const re = new RegExp(source, "gi");
  const out: { start: number; end: number; text: string }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m[0].length === 0) {
      re.lastIndex++;
      continue;
    }
    out.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  }
  return out;
}

function overlaps(a: Span, b: Span): boolean {
  return a.start < b.end && b.start < a.end;
}

const FEATURE_NOUNS = ["sections", "pages", "screens", "forms", "products", "posts", "images", "users"];

export function extract(text: string): { candidates: Candidate[]; segments: Segment[] } {
  const segments = segment(text);
  const candidates: Candidate[] = [];
  const seen = new Set<string>();

  const push = (c: Candidate) => {
    if (seen.has(c.id)) return;
    seen.add(c.id);
    candidates.push(c);
  };

  const isNegative = (seg: Segment | undefined): boolean => {
    if (!seg) return false;
    return LEXICON.negativePatterns.some((p) => new RegExp(p.regex, "i").test(seg.text));
  };

  // Dates first: counts must not read the digits of a date.
  const dateMatches = LEXICON.datePatterns.flatMap((p) => matches(text, p.regex));
  for (const m of dateMatches) {
    push({
      id: "date.deadline",
      kind: "date",
      title: `Deadline: ${m.text}`,
      span: { start: m.start, end: m.end },
      evidence: m.text,
      meta: { date: m.text },
    });
  }

  // Deliverables and named features.
  for (const d of LEXICON.deliverableNouns) {
    const source = `\\b(?:${d.match.map(escapeRegExp).join("|")})\\b`;
    for (const m of matches(text, source)) {
      const seg = segmentAt(segments, m.start);
      const negative = isNegative(seg);
      const id = negative ? `${d.id}-exclusion` : d.id;
      const kind: ItemKind = d.id.startsWith("feature.") ? "feature" : "deliverable";
      push({
        id,
        kind,
        title: negative ? `${m.text} (excluded)` : m.text,
        span: { start: m.start, end: m.end },
        evidence: m.text,
        negative,
      });
    }
  }

  // Counts attached to a noun: "3 sections".
  for (const p of LEXICON.countPatterns) {
    for (const m of matches(text, p.regex)) {
      if (dateMatches.some((d) => overlaps(d, m))) continue;
      if (/^(19|20)\d{2}$/.test(m.text)) continue;
      const rest = text.slice(m.end);
      const next = rest.match(/^\s+([a-zA-Z]+)/);
      if (!next) continue;
      const noun = next[1].toLowerCase();
      if (!FEATURE_NOUNS.includes(noun)) continue;
      const end = m.end + next[0].length;
      push({
        id: `feature.${noun}`,
        kind: "feature",
        title: `${m.text} ${noun}`,
        span: { start: m.start, end },
        evidence: text.slice(m.start, end),
        approx: Boolean(p.approx),
      });
    }
  }

  // Responsibilities.
  for (const p of LEXICON.responsibilityPatterns) {
    for (const m of matches(text, p.regex)) {
      push({
        id: p.id,
        kind: "responsibility",
        title: m.text.trim(),
        span: { start: m.start, end: m.end },
        evidence: m.text.trim(),
      });
    }
  }

  // Budget constraint.
  for (const m of matches(text, "\\b(?:budget|price|cost)\\b")) {
    const seg = segmentAt(segments, m.start);
    push({
      id: "constraint.budget",
      kind: "constraint",
      title: "Budget",
      span: { start: seg?.start ?? m.start, end: seg?.end ?? m.end },
      evidence: seg?.text ?? m.text,
    });
  }

  return { candidates, segments };
}
