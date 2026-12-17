import { LEXICON } from "./lexicon";
import { clauseAround, segment, segmentAt } from "./segment";import type { ItemKind, Segment } from "./types";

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
  labelHint?: "unclear";
  meta?: Record<string, string>;
}

const STOPWORDS = new Set([
  "a", "an", "the", "no", "not", "our", "your", "my", "this", "that", "with", "and", "or",
  "for", "of", "to", "in", "on", "we", "i", "need", "needs", "want", "wants", "have", "has",
  "is", "are", "it", "its", "should", "must", "will", "can", "also", "just", "new",
]);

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

/** P9: include a directly preceding noun/adjective: "booking form" not "form". */
function expandStart(text: string, start: number): number {
  const before = text.slice(Math.max(0, start - 24), start);
  const m = before.match(/([A-Za-z][A-Za-z-]*)\s+$/);
  if (!m) return start;
  if (STOPWORDS.has(m[1].toLowerCase())) return start;
  // Do not steal a fragment of a hyphenated compound: "5-page website" must
  // not expand to "page website" (that would overlap and swallow "5-page").
  const matchStart = before.length - m[0].length;
  if (matchStart > 0 && /[A-Za-z0-9-]/.test(before[matchStart - 1])) return start;
  return start - m[0].length;
}

export function extract(text: string): { candidates: Candidate[]; segments: Segment[] } {
  const segments = segment(text);
  const candidates: Candidate[] = [];
  const seen = new Set<string>();
  const accepted: Span[] = [];

  const push = (c: Candidate) => {
    if (seen.has(c.id)) return;
    if (accepted.some((s) => overlaps(s, c.span))) return;
    seen.add(c.id);
    accepted.push(c.span);
    candidates.push(c);
  };

  const isNegative = (span: Span): boolean => {
    const clause = clauseAround(text, span.start, span.end);
    return LEXICON.negativePatterns.some((p) => new RegExp(p.regex, "i").test(clause.text));
  };

  const isPreexisting = (span: Span): boolean => {
    const clause = clauseAround(text, span.start, span.end);
    return /\b(?:we|i)\s+(?:already\s+)?have\b/i.test(clause.text);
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

  // Durations ("3 weeks") are usable deadlines; relative dates keep their year uncertainty.
  for (const p of LEXICON.durationPatterns) {
    for (const m of matches(text, p.regex)) {
      if (accepted.some((s) => overlaps(s, m))) continue;
      push({
        id: "date.deadline",
        kind: "date",
        title: `Deadline: ${m.text}`,
        span: { start: m.start, end: m.end },
        evidence: m.text,
        meta: { date: m.text },
      });
    }
  }
  for (const p of LEXICON.relativeDatePatterns) {
    for (const m of matches(text, p.regex)) {
      if (accepted.some((s) => overlaps(s, m))) continue;
      push({
        id: "date.deadline",
        kind: "date",
        title: `Deadline: ${m.text}`,
        span: { start: m.start, end: m.end },
        evidence: m.text,
        labelHint: "unclear",
        meta: { date: m.text },
      });
    }
  }

  // Named deliverables / features. Longest phrase wins on overlap.
  const nounMatches: { id: string; text: string; start: number; end: number }[] = [];
  for (const d of LEXICON.deliverableNouns) {
    const source = `\\b(?:${d.match.map(escapeRegExp).join("|")})\\b`;
    for (const m of matches(text, source)) {
      nounMatches.push({ id: d.id, text: m.text, start: expandStart(text, m.start), end: m.end });
    }
  }
  nounMatches.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start));
  for (const m of nounMatches) {
    if (isPreexisting(m)) continue;
    const negative = isNegative(m);
    const id = negative ? `${m.id}-exclusion` : m.id;
    const kind: ItemKind = m.id.startsWith("feature.") ? "feature" : "deliverable";
    let span = { start: m.start, end: m.end };
    if (negative) {
      // Quote the negating clause, not just the noun: "No login needed".
      const clause = clauseAround(text, m.start, m.end);
      const trimmed = clause.text.trim();
      if (trimmed.length > 0 && trimmed.length <= 60) {
        span = {
          start: clause.start + (clause.text.length - clause.text.trimStart().length),
          end: clause.start + clause.text.trimEnd().length,
        };
      }
    }
    push({
      id,
      kind,
      title: negative ? `${text.slice(span.start, span.end)} (excluded)` : text.slice(m.start, m.end),
      span,
      evidence: text.slice(span.start, span.end),
      negative,
    });
  }

  // Counts attached to a known noun: "3 sections", or hyphenated "5-page".
  for (const p of LEXICON.countPatterns) {
    for (const m of matches(text, p.regex)) {
      if (dateMatches.some((d) => overlaps(d, m))) continue;
      if (/^(19|20)\d{2}$/.test(m.text)) continue;
      let noun: string;
      let end = m.end;
      if (p.id === "count.hyphen") {
        const hm = m.text.match(/-(page|screen|section)s?\b/i);
        if (!hm) continue;
        noun = `${hm[1].toLowerCase()}s`;
      } else {
        const rest = text.slice(m.end);
        const next = rest.match(/^\s+([a-zA-Z]+)/);
        if (!next) continue;
        noun = next[1].toLowerCase();
        if (!LEXICON.countNouns.includes(noun)) continue;
        end = m.end + next[0].length;
      }
      if (!LEXICON.countNouns.includes(noun)) continue;
      const digits = m.text.match(/^\d+/);
      push({
        id: `feature.${noun}`,
        kind: "feature",
        title: `${digits ? digits[0] : m.text} ${noun}`,
        span: { start: m.start, end },
        evidence: text.slice(m.start, end),
        approx: Boolean(p.approx),
      });
    }
  }

  // Responsibilities ("we provide copy", "we'll send photos").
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

  // Budget: keep the amount phrase tight, not the whole sentence.
  for (const m of matches(text, "\\b(?:budget|price|cost|pay|fee)\\b")) {
    const clause = clauseAround(text, m.start, m.end);
    const seg = segmentAt(segments, m.start);
    const window = seg ?? clause;
    const amount = LEXICON.amountPatterns
      .flatMap((p) => matches(window.text, p))
      .sort((a, b) => b.text.length - a.text.length)[0];
    const span = amount
      ? { start: window.start + amount.start, end: window.start + amount.end }
      : clause.text.trim().length <= 40
        ? { start: clause.start + (clause.text.length - clause.text.trimStart().length), end: clause.start + clause.text.trimEnd().length }
        : { start: m.start, end: m.end };
    push({
      id: "constraint.budget",
      kind: "constraint",
      title: "Budget",
      span,
      evidence: text.slice(span.start, span.end),
    });
    break;
  }

  // A bare amount with no budget word is still a budget ("max $5k").
  if (!candidates.some((c) => c.id === "constraint.budget")) {
    const amount = LEXICON.amountPatterns
      .flatMap((p) => matches(text, p))
      .sort((a, b) => b.text.length - a.text.length)[0];
    if (amount) {
      push({
        id: "constraint.budget",
        kind: "constraint",
        title: "Budget",
        span: { start: amount.start, end: amount.end },
        evidence: amount.text,
      });
    }
  }

  return { candidates, segments };
}
