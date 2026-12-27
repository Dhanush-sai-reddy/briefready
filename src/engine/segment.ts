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

/** The clause around a span: bounded by , . ; ! ? newline and and/but/instead. */
export function clauseAround(text: string, start: number, end: number): { start: number; end: number; text: string } {
  const boundary = /[,.;!?\n]|\band\b|\bbut\b|\binstead\b/gi;

  const before = text.slice(0, start);
  let s = 0;
  let m: RegExpExecArray | null;
  while ((m = boundary.exec(before)) !== null) s = m.index + m[0].length;

  boundary.lastIndex = end;
  const after = boundary.exec(text);
  const e = after ? after.index : text.length;

  return { start: s, end: e, text: text.slice(s, e) };
}

const SCHEDULE_TALK =
  /\b(?:call|meet|meeting|zoom|catch\s+up|talk|chat|discuss|availability|huddle|standup|baat|baat-cheet|milte|milna|milenge|phone)\b/i;

/** True when the clause schedules a conversation, not a delivery ("call me tomorrow"). */
export function isSchedulingTalk(text: string, start: number, end: number): boolean {
  return SCHEDULE_TALK.test(clauseAround(text, start, end).text);
}
