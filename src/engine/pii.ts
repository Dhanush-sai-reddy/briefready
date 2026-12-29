/**
 * On-device PII masking, run before anything else in analyze().
 * Emails, phone numbers (Indian formats plus +/00 international and US
 * (xxx) xxx-xxxx) and UPI handles are replaced with same-length block
 * tokens, so every character offset in the masked text still indexes the
 * same position — quote verification stays byte-exact against the masked
 * string the user (and any export) actually sees.
 * Bare names are never guessed; only self-introduced names ("I am Priya",
 * "main Priya hoon") and their exact repeats are masked.
 */
import { escapeRegExp } from "./normalize";

export interface PiiMaskResult {
  text: string;
  count: number;
  kinds: string[];
}

const PATTERNS: { kind: string; re: RegExp }[] = [
  { kind: "email", re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g },
  {
    kind: "phone",
    re: /(?:\+91[\s-]?|91[\s-]?|0)?\b[6-9]\d{9}\b|(?:\+91[\s-]?)?\b[6-9]\d(?:[\s-]\d{3})[\s-]\d{5}\b|(?:\+91[\s-]?)?\b[6-9]\d{2}[\s-]\d{3}[\s-]\d{4}\b|\b[6-9]\d{4}[\s-]\d{5}\b/g,
  },
  {
    // International numbers with an explicit + or 00 country prefix
    // ("+1 (415) 555-2671", "+44 (0)20 7946 0958", "0044 20 7946 0958").
    kind: "phone",
    re: /(?<![\w+])(?:\+|00)[\s.-]?[1-9]\d{0,2}(?:[\s.-]?\(\d{1,4}\)[\s.-]?)?(?:[\s.-]?\(?\d{2,5}\)?){2,}(?!\d)/g,
  },
  {
    // Common national formats without a country prefix: US (415) 555-2671 / 415-555-2671.
    kind: "phone",
    re: /(?<!\d)(?:\(\d{3}\)\s?\d{3}[-.\s]\d{4}|\d{3}[-.\s]\d{3}[-.\s]\d{4})(?!\d)/g,
  },
  { kind: "upi", re: /\b[\w.\-]{2,}@[a-z]{2,}\b/g },
];

/**
 * Self-introduced names only (conservative, pattern-anchored): "I am Priya",
 * "my name is Rahul Sharma", "main Priya hoon", "en peru Kavya". The
 * captured name — never the intro phrase — is masked, and every repeat of
 * that exact name elsewhere in the message is masked too. A small stoplist
 * rejects lookalikes ("I am looking for…"). Bare capitalised words are
 * never guessed to be names.
 */
const NAME_INTRO =
  /\b(?:[Ii] am|[Ii]'m|[Tt]his is|[Mm]y name is|[Mm]yself|[Rr]egards|[Tt]hank you|[Cc]heers)[,:]?\s+([A-Z][a-z]{1,20}(?:\s+[A-Z][a-z]{1,20})?)|\b(?:[Mm]ain|[Mm]ai|[Mm]era naam|[Mm]eraa naam)\s+([A-Z][a-z]{1,20})(?=\s*(?:hoon|hu|hun|here|bol|,|\.|$))|\b(?:[Nn]aan|[Ee]n peru|[Ee]n name)\s+([A-Z][a-z]{1,20})/g;

const NOT_NAMES = new Set([
  "Looking", "Planning", "Hoping", "Interested", "Building", "Starting",
  "Running", "Trying", "Going", "Writing", "Reaching", "Contacting",
  "Urgent", "Important", "Regarding", "About", "The", "A", "An", "Our",
  "My", "We", "Your", "Need", "Hello", "Hi", "Hey", "Team", "Website",
  "App", "Shop", "Bakery", "Store", "Company", "Startup", "Business",
  "Client", "Please", "Kindly", "New", "Online", "Modern", "Simple",
]);

export function maskPII(input: string): PiiMaskResult {
  let count = 0;
  const kinds: string[] = [];
  // Fresh regex copies per call: shared /g regexes carry lastIndex state
  // across calls, which makes matches depend on call order (tested bug).
  const spans: { start: number; end: number; kind: string }[] = [];
  const fresh = (re: RegExp) => new RegExp(re.source, "g");

  for (const { kind, re } of PATTERNS) {
    for (const m of input.matchAll(fresh(re))) {
      spans.push({ start: m.index, end: m.index + m[0].length, kind });
    }
  }

  // Self-introduced names (from the unmasked text), then every exact repeat.
  const names = new Set<string>();
  for (const m of input.matchAll(fresh(NAME_INTRO))) {
    const name = m[1] ?? m[2] ?? m[3];
    if (!name || NOT_NAMES.has(name.split(/\s+/)[0])) continue;
    names.add(name);
  }
  for (const name of names) {
    const re = new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(name)}(?![A-Za-z0-9])`, "g");
    for (const m of input.matchAll(re)) spans.push({ start: m.index, end: m.index + m[0].length, kind: "name" });
  }

  if (spans.length === 0) return { text: input, count: 0, kinds: [] };
  spans.sort((a, b) => a.start - b.start);
  const chars = input.split("");
  let cursor = -1;
  for (const s of spans) {
    if (s.start < cursor) continue; // overlap: first pattern wins
    cursor = s.end;
    count += 1;
    if (!kinds.includes(s.kind)) kinds.push(s.kind);
    for (let i = s.start; i < s.end; i += 1) chars[i] = "█";
  }
  return { text: chars.join(""), count, kinds };
}
