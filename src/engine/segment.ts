import type { Segment } from "./types";

/**
 * Split into sentence/clause segments on . ! ? ; and line breaks.
 * Offsets are relative to the input text.
 */
export function segment(text: string): Segment[] {
  const segments: Segment[] = [];
  const re = /[^.!?;\n]+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const raw = m[0];
    const leading = raw.length - raw.trimStart().length;
    const trimmed = raw.trim();
    if (trimmed.length === 0) continue;
    const start = m.index + leading;
    segments.push({ text: trimmed, start, end: start + trimmed.length });
  }
  return segments;
}

export function segmentAt(segments: Segment[], offset: number): Segment | undefined {
  return segments.find((s) => offset >= s.start && offset < s.end);
}
