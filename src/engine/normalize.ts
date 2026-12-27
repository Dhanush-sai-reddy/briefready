import type { Evidence } from "./types";

export interface Normalized {
  text: string;
  /** Map a [start, end) range in normalized text back to the original request. */
  toOriginal: (start: number, end: number) => Evidence;
}

const CHAR_MAP: Record<string, string> = {
  "\u201c": '"',
  "\u201d": '"',
  "\u201e": '"',
  "\u201f": '"',
  "\u2018": "'",
  "\u2019": "'",
  "\u201a": "'",
  "\u201b": "'",
  "\u2013": "-",
  "\u2014": "-",
  "\u2212": "-",
  // Devanagari digits fold to ASCII (1 char -> 1 char, offsets preserved),
  // so Hindi-script amounts/counts ("१५,०००", "५ पेज") enter the same rules.
  "\u0966": "0",
  "\u0967": "1",
  "\u0968": "2",
  "\u0969": "3",
  "\u096a": "4",
  "\u096b": "5",
  "\u096c": "6",
  "\u096d": "7",
  "\u096e": "8",
  "\u096f": "9",
};

const ZERO_WIDTH = /[\u200B-\u200D\uFEFF]/;

/** Fold one original character to its comparable form ("" = drop). */
function foldChar(c: string): string {
  if (ZERO_WIDTH.test(c)) return "";
  const mapped = CHAR_MAP[c] ?? c;
  return mapped.normalize("NFC");
}

/** Fold a whole string the same way, for quote comparison. */
export function foldText(s: string): string {
  let out = "";
  for (const c of s) out += foldChar(c);
  return out;
}

export function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Fold typographic variants (NFC, curly quotes, dashes, zero-width) and
 * collapse whitespace, keeping a map back to the untouched original string.
 * Known limit: NFC is applied per character, so a combining mark that would
 * compose with the previous base character stays decomposed.
 */
export function normalize(request: string): Normalized {
  const out: string[] = [];
  const map: { start: number; end: number }[] = [];
  let prevSpace = false;

  for (let i = 0; i < request.length; i++) {
    let piece = foldChar(request[i]);
    if (piece === "") continue;
    if (/^\s+$/.test(piece)) piece = " ";
    for (const ch of piece) {
      if (ch === " ") {
        if (out.length === 0 || prevSpace) continue;
        out.push(" ");
        map.push({ start: i, end: i + 1 });
        prevSpace = true;
      } else {
        out.push(ch);
        map.push({ start: i, end: i + 1 });
        prevSpace = false;
      }
    }
  }

  while (out.length > 0 && out[out.length - 1] === " ") {
    out.pop();
    map.pop();
  }

  const text = out.join("");
  return {
    text,
    toOriginal(start: number, end: number): Evidence {
      if (end <= start || map.length === 0) return { text: "", start: 0, end: 0 };
      const s = map[start].start;
      const e = map[end - 1].end;
      return { text: request.slice(s, e), start: s, end: e };
    },
  };
}
