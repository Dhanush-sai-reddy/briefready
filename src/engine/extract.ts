import { LEXICON } from "./lexicon";
import { escapeRegExp } from "./normalize";
import { clauseAround, isSchedulingTalk, overlaps, segment } from "./segment";
import type { ItemKind } from "./types";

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
  labelHint?: "unclear";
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

/** True when the gap before a restated value carries a correction cue. */
function hasCorrectionCue(text: string, prevEnd: number, start: number): boolean {
  const gap = text.slice(prevEnd, start);
  return (
    gap.length > 0 &&
    gap.length <= 60 &&
    (CORRECTION_CUE_HEAD.test(gap) || CORRECTION_CUE_TAIL.test(gap))
  );
}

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

/** Canonical key for a date phrase so equal dates in another format don't conflict. */
const MONTH_NUM: Record<string, string> = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

function dateKey(raw: string): string {
  const s = raw
    .toLowerCase()
    .replace(/\b(\d{1,2})(st|nd|rd|th)\b/g, "$1")
    .replace(/,/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  // dd/mm/yyyy, dd-mm-yyyy, dd.mm.yy (Indian day-first order).
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?$/);
  if (m) {
    let year = m[3] ?? "";
    if (year.length === 2) year = `20${year}`;
    return `${year}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }
  m = s.match(/^(\d{1,2}) (?:of )?([a-z]+) (\d{4})?$/);
  if (m && MONTH_NUM[m[2].slice(0, 3)]) {
    return `${m[3] ?? ""}-${MONTH_NUM[m[2].slice(0, 3)]}-${m[1].padStart(2, "0")}`;
  }
  m = s.match(/^([a-z]+) (\d{1,2}) (\d{4})?$/);
  if (m && MONTH_NUM[m[1].slice(0, 3)]) {
    return `${m[3] ?? ""}-${MONTH_NUM[m[1].slice(0, 3)]}-${m[2].padStart(2, "0")}`;
  }
  return s;
}

const NUM_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
  nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14,
  fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70,
  eighty: 80, ninety: 90,
  ek: 1, do: 2, tin: 3, teen: 3, char: 4, chaar: 4, paanch: 5, chhah: 6,
  saat: 7, aath: 8, nau: 9, dus: 10, das: 10, pandrah: 15, bees: 20,
  tees: 30, chaalees: 40, pachaas: 50, saath: 60, assi: 70, nabbe: 80,
  dedh: 1.5, dhai: 2.5, dhaai: 2.5,
};
const MULT_WORDS: Record<string, number> = {
  thousand: 1000, hazaar: 1000, hazar: 1000, lakh: 100000, lakhs: 100000,
  lac: 100000, lacs: 100000, million: 1000000, m: 1000000, k: 1000,
  crore: 10000000, crores: 10000000, cr: 10000000,
};

function wordAmount(tokens: string[]): number | null {
  let value = 0;
  let current = 0;
  for (const t of tokens) {
    if (t in NUM_WORDS) current += NUM_WORDS[t];
    else if (t in MULT_WORDS) {
      value += (current || 1) * MULT_WORDS[t];
      current = 0;
    } else return null;
  }
  return value + current;
}

/** Canonical key for an amount phrase so "$2,000", "$2000" and "2000 usd" compare equal. */
function amountKey(raw: string): string {
  const s = raw
    .toLowerCase()
    .replace(/,/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(?:rs\.?|inr|\$|₹|€|£)\s?/, "")
    .replace(/\s?(?:usd|inr|eur|gbp|rupees?|rupaye|rupay|rs\.?|dollars?)$/, "")
    .trim();
  // Number + multiplier ("2k", "15 hazaar", "2 lakh", "₹1.5 lakh").
  let m = s.match(/^(\d+(?:\.\d+)?)\s*(k|lakh|lakhs|lac|lacs|cr|crore|crores|thousand|hazaar|hazar|million|m)?$/);
  if (m) {
    let n = parseFloat(m[1]);
    const mult = m[2] ? MULT_WORDS[m[2]] ?? 1000 : 1;
    n *= mult;
    return String(n);
  }
  // Word amounts ("ten thousand", "pandrah hazaar").
  const words = wordAmount(s.split(" "));
  if (words !== null && words > 0) return String(words);
  return s;
}

function countKey(title: string): string {
  const m = title.match(/^(\S+)\s+(.*)$/);
  if (!m) return title.toLowerCase();
  const word = NUM_WORDS[m[1].toLowerCase()];
  return `${word ?? m[1].toLowerCase()} ${m[2].toLowerCase()}`;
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

// Pasted recruitment ads are not project briefs. Two or more hiring signals
// with no project-request cue mark the text as a job posting; deliverable and
// feature nouns inside it are the employer's business, not client requirements.
const JOB_AD_SIGNALS: RegExp[] = [
  /\bjob\s+description\b/i,
  /\bsalary\b/i,
  /\b(?:ctc|p\.?\s*a\.?|per\s+annum|lpa)\b/i,
  /\bnotice\s+period\b/i,
  /\bcandidates?\b/i,
  /\bqualifications?\b/i,
  /\broles?\s*(?:and|&|\/)\s*responsibilit/i,
  /\binterviews?\b/i,
  /\bwalk[- ]?in\b/i,
  /\bdesignation\b/i,
  /\bcompany\s+profile\b/i,
  /\b\d+\+?\s*(?:to\s*\d+\s*)?years?\s+(?:of\s+)?experience\b/i,
  /\bjoin\s+(?:our|the)\s+team\b/i,
  /\b(?:we\s+are\s+)?hiring\b/i,
  /\b(?:perks|benefits|insurance|paid\s+vacation|sick\s+leaves?)\b/i,
  /\bfull[- ]?time\b/i,
  /\b(?:keyskills|key\s*skills|required\s+skills|skill\s+set)\b/i,
  /\bwork\s+location\b/i,
];

const PROJECT_CUES: RegExp = /\b(?:budget|deadline|deliverables?|fixed\s+price|milestones?)\b|\b(?:we|i)\s+(?:need|want|would\s+like)\b|\bneed(?:s)?\s+to\s+(?:build|create|develop|make|design|redesign|fix|integrate)\b|\b(?:build|create|develop|make|design)\s+(?:a|an|me|our|the)\b|\b(?:looking|searching)\s+for\b[^.;]{0,60}\b(?:to|who\s+can)\s+(?:build|create|develop|design|make|redesign|fix|integrate|migrate|revamp)\b/i;

export function isJobAdPosting(text: string): boolean {
  let hits = 0;
  for (const re of JOB_AD_SIGNALS) {
    if (re.test(text)) hits++;
    if (hits >= 2) break;
  }
  if (hits < 2) return false;
  return !PROJECT_CUES.test(text);
}

/** True when a matched term sits in an ignored context (idiom, job ad). */
export function ignoredTermAt(text: string, id: string, start: number, end: number): boolean {
  const def = LEXICON.deliverableNouns.find((d) => d.id === id);
  if (!def?.ignore) return false;
  const clause = clauseAround(text, start, end);
  return def.ignore.some((src) => new RegExp(src, "i").test(clause.text));
}

export function extract(text: string): { candidates: Candidate[] } {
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

  /** First free id for a value slot: base, then base-alt, base-alt-2, ... */
  const allocId = (base: string): string => {
    if (!seen.has(base)) return base;
    let n = 1;
    while (seen.has(n === 1 ? `${base}-alt` : `${base}-alt-${n}`)) n++;
    return n === 1 ? `${base}-alt` : `${base}-alt-${n}`;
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
    // Inability is a bug report about the noun, not an exclusion of it:
    // "users can not seem to login" (broken login) must not exclude login.
    if (/(?:can\s*not|cannot|can't|unable\s+to|fails?\s+to|failed\s+to)\b[^,;]{0,24}$/i.test(before)) return false;
    const after = clause.text.slice(span.end - clause.start);
    if (/^\W{0,20}\b(?:is|are|was|were|be)\s+(?:not|never)\s+(?:needed|wanted|required|included|necessary)\b/i.test(after)) return true;
    if (/\b(?:exclude|excluded|excluding|out\s+of\s+scope)\b/i.test(clause.text)) return true;
    // Otherwise the negator must sit within six words before the noun
    // ("no login needed", "don't want online payments"). A negator later
    // in the clause ("won't use the existing site", "plugin is not
    // working", "log in without your password") does not exclude it.
    // Negated wanting/needing governs the noun however far away it sits:
    // "we do not want online payments", "no need for a login".
    if (/\b(?:don't|doesn't|didn't|won't|do\s+not|does\s+not|did\s+not|never)\s+(?:want|need|require|include)\b/i.test(before)) return true;
    if (/\bno\s+(?:need|use)\s+for\b/i.test(before)) return true;
    // Otherwise the negator must sit next to the noun ("no login", "not a
    // blog", "without login"). A negator by the verb ("won't use the
    // existing site", "is not working") does not exclude the noun.
    // "without rebuilding the site": a gerund after "without" describes
    // manner, not scope exclusion.
    if (/\bwithout\s+\w+ing\s+(?:the|a|an)?\s*$/i.test(before.trim())) return false;
    const tail = before.trim().split(/\s+/).filter(Boolean).slice(-2).join(" ");
    return /\b(?:no|not|without|never)\b/i.test(tail);
  };

  const isPreexisting = (span: Span): boolean => {
    const clause = clauseAround(text, span.start, span.end);
    if (
      /\b(?:we|i)\s+(?:already\s+)?have\b/i.test(clause.text) ||
      /\bmy\s+\w+\s+already\s+(?:exists|exist|works?)\b/i.test(clause.text) ||
      /\bi\s+saw\s+\w+\b/i.test(clause.text)
    ) {
      return true;
    }
    // Work done in the past ("You built our site last year") is an existing
    // asset, not a deliverable to quote; a "like/ similar to" reference still is.
    const pastBuild =
      /\b(?:you|we|they|i|someone)\s+(?:already\s+)?(?:built|made|created|designed|developed|launched)\b[^.;]{0,40}\b(?:last\s+(?:year|month|week)|years?\s+ago|previously|earlier|in\s+20\d{2})\b/i;
    return (
      pastBuild.test(clause.text) &&
      !/\b(?:like|similar\s+to|inspired\s+by|clone|copy\s+of|replicat\w*)\b/i.test(clause.text)
    );
  };
  // Dates first: counts must not read the digits of a date. A correction cue
  // ("Deadline 15 March. Actually 20 March.") supersedes the earlier date.
  // Without a cue, a second DIFFERENT date is a value conflict: both values
  // are kept (primary + `-alt`), quoted, and paired by findConflicts so the
  // question pack asks which one is right. Same date restated is not a conflict.
  const dateHits: { m: { start: number; end: number; text: string }; hint?: "unclear" }[] = [];
  for (const p of LEXICON.datePatterns) {
    for (const m of matches(text, p.regex)) dateHits.push({ m });
  }
  for (const p of LEXICON.durationPatterns) {
    for (const m of matches(text, p.regex)) dateHits.push({ m });
  }
  for (const p of LEXICON.relativeDatePatterns) {
    for (const m of matches(text, p.regex)) dateHits.push({ m, hint: "unclear" });
  }
  dateHits.sort((a, b) => a.m.start - b.m.start || b.m.end - b.m.start - (a.m.end - a.m.start));
  const dateMatches = dateHits.map((h) => h.m);

  let lastDateIdx: number | undefined;
  const pushDate = (m: { start: number; end: number; text: string }, labelHint?: "unclear"): void => {
    if (accepted.some((s) => overlaps(s, m))) return;
    // Employment durations in pasted job-ad text ("6 months fixed-term
    // contract", "2 weeks vacation", "12 month support contract") are not
    // delivery deadlines: skip a bare duration when an employment noun
    // follows it inside the same sentence.
    const trimmed = m.text.trim();
    // "operate 24/7" is uptime wording, not a date.
    if (/^24\s*[/x.-]\s*7$/i.test(trimmed)) return;
    // Job-ad paperwork ("Notice Period: 30 days", "probation 6 months") is not a deadline.
    if (/\b(?:notice\s+period|probation(?:\s+period)?|joining\s+(?:date|time)|date\s+of\s+joining|serving\s+notice)\b/i.test(clauseAround(text, m.start, m.end).text)) return;
    if (
      /^\d{1,2}\s+(?:days?|weeks?|months?|din|hafte|mahine|mahina)$/i.test(trimmed) ||
      /^(?:in|within)\s+\d{1,2}\s+(?:days?|weeks?|months?)$/i.test(trimmed)
    ) {
      const after = text.slice(m.end, m.end + 32).split(/[.!?;\n]/)[0];
      if (/\b(?:contract|traineeship|vacation|leave|probation|internship|apprenticeship)\b/i.test(after)) return;
    }
    // "Call me tomorrow" is scheduling talk, not a project deadline.
    if (labelHint && isSchedulingTalk(text, m.start, m.end)) return;
    if (lastDateIdx !== undefined) {
      const prev = candidates[lastDateIdx];
      const cue = hasCorrectionCue(text, prev.span.end, m.start);
      if (cue) {
        prev.superseded = true;
        supersede(lastDateIdx);
        lastDateIdx = undefined;
      } else if (dateKey(prev.evidence) === dateKey(m.text)) {
        return; // same date restated: keep the single item
      }
    }
    const idx = push({
      id: allocId("date.deadline"),
      kind: "date",
      title: `Deadline: ${m.text}`,
      span: { start: m.start, end: m.end },
      evidence: m.text,
      ...(labelHint ? { labelHint } : {}),
    });
    if (idx !== null) lastDateIdx = idx;
  };

  for (const h of dateHits) pushDate(h.m, h.hint);

  // Named deliverables / features. Longest phrase wins on overlap.
  const nounMatches: { id: string; text: string; start: number; end: number; ignore?: string[] }[] = [];
  const jobAd = isJobAdPosting(text);
  for (const d of jobAd ? [] : LEXICON.deliverableNouns) {
    // JS \b is ASCII-only, so non-ASCII terms (Devanagari) need unicode
    // letter-boundary lookarounds instead of \b.
    const nonAscii = d.match.some((t) => /[^\x00-\x7F]/.test(t));
    const source = nonAscii
      ? `(?<![\\p{L}0-9])(?:${d.match.map((t) => escapeRegExp(t) + (/^[\x00-\x7F]+$/.test(t) && !/s$/i.test(t) ? "s?" : "")).join("|")})(?![\\p{L}\\p{M}0-9])`
      : `\\b(?:${d.match.map((t) => escapeRegExp(t) + (/s$/i.test(t) ? "" : "s?")).join("|")})\\b`;
    for (const m of matches(text, source, nonAscii ? "giu" : "gi")) {
      nounMatches.push({
        id: d.id,
        text: m.text,
        start: expandStart(text, m.start),
        end: m.end,
        ...(d.ignore ? { ignore: d.ignore } : {}),
      });
    }
  }
  nounMatches.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start));
  for (const m of nounMatches) {
    if (m.ignore && ignoredTermAt(text, m.id, m.start, m.end)) continue;
    if (isPreexisting(m)) continue;
    // "the login info/credentials" is sharing access, not a login feature.
    if (m.id === "feature.login" && /^\W{0,3}(info|details|credentials)\b/i.test(text.slice(m.end, m.end + 24))) continue;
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
  // ("5 pages. Actually 3 pages."). Without a cue, two different counts are a
  // value conflict: both values are kept (base + `-alt`), quoted, and paired.
  const countHits: { m: { start: number; end: number; text: string }; approx: boolean; noun: string; end: number }[] = [];
  for (const p of jobAd ? [] : LEXICON.countPatterns) {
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
        end = m.end + next[0].length;
      }
      if (!LEXICON.countNouns.includes(noun)) continue;
      // "2 product lines" is company background, not a product count.
      if (noun === "products" && /^\s*[-]?\s*lines?\b/i.test(text.slice(end))) continue;
      countHits.push({ m, approx: Boolean(p.approx), noun, end });
    }
  }
  countHits.sort((a, b) => a.m.start - b.m.start || b.end - a.end);
  const lastCount = new Map<string, number>();
  for (const hit of countHits) {
    const { m, noun, end } = hit;
    if (accepted.some((s) => overlaps(s, m))) continue;
    const digits = m.text.match(/^\d+/);
    const title = `${digits ? digits[0] : m.text} ${noun}`;
    // "Around 10 pages": a hedge immediately before the count makes it approximate.
    const hedged = /\b(around|about|roughly|approximately|lagbhag|kareeb|karib|takreeban|takriban)\s*$/i.test(
      text.slice(Math.max(0, m.start - 16), m.start),
    );
    const prevIdx = lastCount.get(noun);
    if (prevIdx !== undefined) {
      const prev = candidates[prevIdx];
      const cue = hasCorrectionCue(text, prev.span.end, m.start);
      if (cue) {
        prev.superseded = true;
        supersede(prevIdx);
      } else if (
        candidates.some(
          (c) =>
            (c.id === `feature.${noun}` || c.id.startsWith(`feature.${noun}-alt`)) &&
            !c.superseded &&
            countKey(c.title) === countKey(title),
        )
      ) {
        continue; // same value restated, not a conflict
      }
    }
    const idx = push({
      id: allocId(`feature.${noun}`),
      kind: "feature",
      title,
      span: { start: m.start, end },
      evidence: text.slice(m.start, end),
      approx: hit.approx || hedged,
    });
    if (idx !== null) lastCount.set(noun, idx);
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
  // Two different amounts without a correction cue are a value conflict
  // (base + `-alt`, both quoted); a correction cue supersedes the earlier one.
  // Non-ASCII amount patterns (Devanagari) need the u flag for \p classes.
  const budgetWord = "\\b(?:budget|price|cost|pay|fee)\\b";
  const budgetWordRe = new RegExp(budgetWord, "i");
  const amtMatches = (s: string) =>
    LEXICON.amountPatterns.flatMap((p) => matches(s, p, /[^\x00-\x7F]/.test(p) ? "giu" : "gi"));
  const hasBudgetWord = budgetWordRe.test(text);
  const rawAmounts = amtMatches(text).sort((a, b) => a.start - b.start || b.end - a.end);
  const allAmounts: typeof rawAmounts = [];
  for (const a of rawAmounts) {
    if (accepted.some((s) => overlaps(s, a))) continue;
    if (allAmounts.some((x) => overlaps(x, a))) continue;
    // "25% commission", "₹500 commission per lead", "commission: €600" are payouts, not budgets.
    if (/^\s*(%|percent\b|commission\b)/i.test(text.slice(a.end, a.end + 16))) continue;
    if (/\bcommission\s*[:\-]?\s*$/i.test(text.slice(Math.max(0, a.start - 24), a.start))) continue;
    // Salary/CTC lines in pasted job ads are compensation, not a project budget.
    if (/\b(?:salary|ctc|p\.?\s*a\.?|per\s+annum|lpa|stipend|compensation|salary\s+package)\b/i.test(clauseAround(text, a.start, a.end).text)) continue;
    allAmounts.push(a);
  }
  // Budget word may sit in an earlier comma-clause of the same sentence
  // ("Budget is tight, somewhere around 60 hazaar, ..."): test the sentence.
  const sentences = segment(text);
  const chosenAmounts = hasBudgetWord
    ? allAmounts.filter((a) => {
        const sent = sentences.find((x) => a.start >= x.start && a.end <= x.end);
        return sent
          ? budgetWordRe.test(sent.text)
          : budgetWordRe.test(clauseAround(text, a.start, a.end).text);
      })
    : allAmounts;

  if (chosenAmounts.length > 0) {
    let lastBudgetIdx: number | undefined;
    for (const m of chosenAmounts) {
      if (lastBudgetIdx !== undefined) {
        const prev = candidates[lastBudgetIdx];
        const gapText = text.slice(prev.span.end, m.start);
        // A range ("$2k - $3k", "₹12,500 – ₹37,500") is one budget, not a conflict.
        if (/^[\s\-–—~]{1,6}$/.test(gapText) || /^\s+to\s+$/i.test(gapText)) {
          prev.span = { start: prev.span.start, end: m.end };
          prev.evidence = text.slice(prev.span.start, prev.span.end);
          continue;
        }
        const cue = hasCorrectionCue(text, prev.span.end, m.start);
        if (cue) {
          prev.superseded = true;
          supersede(lastBudgetIdx);
          lastBudgetIdx = undefined;
        } else if (amountKey(prev.evidence) === amountKey(m.text)) {
          continue; // same amount restated, not a conflict
        }
      }
      const id = allocId("constraint.budget");
      const idx = push({
        id,
        kind: "constraint",
        title: id === "constraint.budget" ? "Budget" : `Budget: ${m.text}`,
        span: { start: m.start, end: m.end },
        evidence: m.text,
      });
      if (idx !== null) lastBudgetIdx = idx;
    }
  } else if (hasBudgetWord) {
    const m = budgetWordRe.exec(text)!;
    const clause = clauseAround(text, m.index, m.index + m[0].length);
    if (/\b(?:salary|ctc|p\.?\s*a\.?|per\s+annum|lpa|stipend|compensation|salary\s+package)\b/i.test(clause.text)) return { candidates };
    const span =
      clause.text.trim().length <= 40
        ? { start: clause.start + (clause.text.length - clause.text.trimStart().length), end: clause.start + clause.text.trimEnd().length }
        : { start: m.index, end: m.index + m[0].length };
    push({
      id: "constraint.budget",
      kind: "constraint",
      title: "Budget",
      span,
      evidence: text.slice(span.start, span.end),
    });
  }

  return { candidates };
}
