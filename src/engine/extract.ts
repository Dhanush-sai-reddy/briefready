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
  /** A later correction in the request replaced this value ("5 pages. Actually 3 pages."). */
  superseded?: boolean;
  /** A second, different value for the same noun was stated with no correction cue. */
  ambiguous?: string;
  labelHint?: "unclear";
  meta?: Record<string, string>;
}

const CORRECTION_WORDS = "(?:actually|instead|correction|i mean|rather|scratch that|no,\\s|sorry,\\s)";

/**
 * A correction cue in the gap between two same-noun counts marks the earlier
 * value as superseded: "5 pages. Actually 3 pages." Two shapes count:
 *  - the cue opens the gap ("... Actually, make it 3 pages."), or
 *  - only punctuation/whitespace follows the cue ("5-page website.
 *    Actually 6 pages.", "... instead 4 sections.").
 * So "Actually, we need 5 pages and 3 pages" (cue followed by real words)
 * never fires, and "No blog needed" (no cue) is untouched.
 */
const CORRECTION_CUE_HEAD = new RegExp(`^\\W{0,3}${CORRECTION_WORDS}`, "i");
const CORRECTION_CUE_TAIL = new RegExp(`${CORRECTION_WORDS}[\\s\\W]*$`, "i");

/** Singular count nouns (and Devanagari equivalents) -> canonical plural id/title. */
const SINGULAR_NOUN: Record<string, string> = {
  page: "pages",
  section: "sections",
  screen: "screens",
  form: "forms",
  product: "products",
  post: "posts",
  image: "images",
  user: "users",
  chart: "charts",
  "पेज": "pages",
  "पृष्ठ": "pages",
};

const STOPWORDS = new Set([
  "a", "an", "the", "no", "not", "our", "your", "my", "this", "that", "with", "and", "or",
  "for", "of", "to", "in", "on", "we", "i", "need", "needs", "want", "wants", "have", "has",
  "is", "are", "it", "its", "should", "must", "will", "can", "also", "just", "new",
]);

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matches(
  text: string,
  source: string,
  flags = "gi",
): { start: number; end: number; text: string }[] {
  const re = new RegExp(source, flags);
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

  const push = (c: Candidate): number | null => {
    if (seen.has(c.id)) return null;
    if (accepted.some((s) => overlaps(s, c.span))) return null;
    seen.add(c.id);
    accepted.push(c.span);
    candidates.push(c);
    return candidates.length - 1;
  };

  /** Rename a stale candidate to a unique `-superseded` id (or -2, -3, ...). */
  const supersede = (idx: number): void => {
    const prev = candidates[idx];
    const base = prev.id.replace(/-superseded(-\d+)?$/, "");
    seen.delete(prev.id);
    let alt = `${base}-superseded`;
    let n = 2;
    while (seen.has(alt)) alt = `${base}-superseded-${n++}`;
    prev.id = alt;
    seen.add(alt);
  };

  const isNegative = (span: Span): boolean => {
    const clause = clauseAround(text, span.start, span.end);
    // "Not just a blog — also a shop": "not just/only" scopes over what's
    // coming in addition, it does not exclude the noun (battery2, 23 Dec).
    const before = clause.text.slice(0, Math.max(0, span.start - clause.start));
    if (/\bnot\s+(?:just|only)\b/i.test(before)) return false;
    return LEXICON.negativePatterns.some((p) => new RegExp(p.regex, "i").test(clause.text));
  };

  const isPreexisting = (span: Span): boolean => {
    const clause = clauseAround(text, span.start, span.end);
    return /\b(?:we|i)\s+(?:already\s+)?have\b/i.test(clause.text)
      || /\bmy\s+\w+\s+already\s+(?:exists|exist|works?)\b/i.test(clause.text)
      || /\bi\s+saw\s+\w+\b/i.test(clause.text);
  };
  // Dates first: counts must not read the digits of a date. A correction cue
  // ("Deadline 15 March. Actually 20 March.") supersedes the earlier date —
  // same rule as counts below; without a cue the first date still wins.
  let lastDateIdx: number | undefined;
  const pushDate = (m: { start: number; end: number; text: string }, labelHint?: "unclear"): void => {
    if (lastDateIdx !== undefined) {
      const prev = candidates[lastDateIdx];
      const gap = text.slice(prev.span.end, m.start);
      if (
        gap.length > 0 &&
        gap.length <= 60 &&
        (CORRECTION_CUE_HEAD.test(gap) || CORRECTION_CUE_TAIL.test(gap))
      ) {
        prev.superseded = true;
        supersede(lastDateIdx);
        lastDateIdx = undefined;
      }
    }
    const idx = push({
      id: "date.deadline",
      kind: "date",
      title: `Deadline: ${m.text}`,
      span: { start: m.start, end: m.end },
      evidence: m.text,
      ...(labelHint ? { labelHint } : {}),
      meta: { date: m.text },
    });
    if (idx !== null && lastDateIdx === undefined) lastDateIdx = idx;
  };

  const dateMatches = LEXICON.datePatterns.flatMap((p) => matches(text, p.regex));
  for (const m of dateMatches) pushDate(m);

  // Durations ("3 weeks") are usable deadlines; relative dates keep their year uncertainty.
  for (const p of LEXICON.durationPatterns) {
    for (const m of matches(text, p.regex)) {
      if (accepted.some((s) => overlaps(s, m))) continue;
      pushDate(m);
    }
  }
  for (const p of LEXICON.relativeDatePatterns) {
    for (const m of matches(text, p.regex)) {
      if (accepted.some((s) => overlaps(s, m))) continue;
      pushDate(m, "unclear");
    }
  }

  // Named deliverables / features. Longest phrase wins on overlap.
  const nounMatches: { id: string; text: string; start: number; end: number }[] = [];
  for (const d of LEXICON.deliverableNouns) {
    // JS \b is ASCII-only, so non-ASCII terms (Devanagari) need unicode
    // letter-boundary lookarounds instead of \b.
    const nonAscii = d.match.some((t) => /[^\x00-\x7F]/.test(t));
    const source = nonAscii
      ? `(?<![\\p{L}0-9])(?:${d.match.map(escapeRegExp).join("|")})(?![\\p{L}\\p{M}0-9])`
      : `\\b(?:${d.match.map(escapeRegExp).join("|")})\\b`;
    for (const m of matches(text, source, nonAscii ? "giu" : "gi")) {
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
  // A same-noun count preceded by a correction cue supersedes the earlier one
  // ("5 pages. Actually 3 pages."): the stale value is demoted and kept
  // visible, never silently dropped.
  const lastCount = new Map<string, number>();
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
        // "a couple of pages": allow an intervening "of" before the noun.
        // \p{L}\p{M} so Devanagari nouns ("५ पेज") count too — vowel signs
        // are \p{M} marks, a letters-only capture truncates the word.
        const next = rest.match(/^\s+(?:of\s+)?([\p{L}\p{M}]+)/u);
        if (!next) continue;
        noun = next[1].toLowerCase();
        // Singular -> canonical plural ("4 page ka" -> feature.pages).
        noun = SINGULAR_NOUN[noun] ?? noun;
        if (!LEXICON.countNouns.includes(noun)) continue;
        end = m.end + next[0].length;
      }
      if (!LEXICON.countNouns.includes(noun)) continue;
      const digits = m.text.match(/^\d+/);
      const title = `${digits ? digits[0] : m.text} ${noun}`;
      // "Around 10 pages": a hedge immediately before the count makes it approximate.
      const hedged = /\b(around|about|roughly|approximately|lagbhag|karib|takreeban)\s*$/i.test(
        text.slice(Math.max(0, m.start - 16), m.start),
      );
      const prevIdx = lastCount.get(noun);
      if (prevIdx !== undefined) {
        const prev = candidates[prevIdx];
        const gap = text.slice(prev.span.end, m.start);
        const cue =
          gap.length > 0 &&
          gap.length <= 60 &&
          (CORRECTION_CUE_HEAD.test(gap) || CORRECTION_CUE_TAIL.test(gap));
        if (cue) {
          prev.superseded = true;
          supersede(prevIdx);
        } else if (prev.title !== title && !prev.ambiguous) {
          // Two different values, no correction cue ("Around 10 pages, illa 6 pages"):
          // keep the first visible but demote it as ambiguous — never confirm either.
          prev.ambiguous = title;
        }
      }
      const idx = push({
        id: `feature.${noun}`,
        kind: "feature",
        title,
        span: { start: m.start, end },
        evidence: text.slice(m.start, end),
        approx: Boolean(p.approx) || hedged,
      });
      if (idx !== null) lastCount.set(noun, idx);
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
  // Non-ASCII amount patterns (Devanagari) need the u flag for \p classes.
  const amtMatches = (s: string) =>
    LEXICON.amountPatterns.flatMap((p) => matches(s, p, /[^\x00-\x7F]/.test(p) ? "giu" : "gi"));
  for (const m of matches(text, "\\b(?:budget|price|cost|pay|fee)\\b")) {
    const clause = clauseAround(text, m.start, m.end);
    const seg = segmentAt(segments, m.start);
    const window = seg ?? clause;
    const amount = amtMatches(window.text).sort((a, b) => b.text.length - a.text.length)[0];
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
    const amount = amtMatches(text).sort((a, b) => b.text.length - a.text.length)[0];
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
