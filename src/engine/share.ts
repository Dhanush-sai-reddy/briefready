import { answerQuestion } from "./honesty";
import type { Brief, Question } from "./types";

/**
 * Zero-server client answer link (pattern pioneered by rival builds, our
 * lean implementation): the questions ride in the URL fragment (`#client=`),
 * which never reaches a server. The client taps options on their phone and
 * copies back a numbered reply; importing that reply reuses answerQuestion,
 * so every flipped label keeps byte-verified reply provenance (invariant 1b).
 * The brief's request text is already PII-masked by analyze(), so nothing
 * private can leak through a shared link.
 */
const CLIENT_PREFIX = "#client=";
const MAX_PAYLOAD = 32000;

export interface ClientLinkPayload {
  v: 1;
  qs: { id: string; text: string; why: string; options: string[] }[];
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/").padEnd(
    encoded.length + ((4 - (encoded.length % 4)) % 4),
    "=",
  );
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/** Open (unanswered) questions only — the client never sees answered cards. */
export function encodeClientLink(brief: Brief): string | null {
  const open = brief.questions.filter((q) => !q.answered);
  if (open.length === 0) return null;
  const payload: ClientLinkPayload = {
    v: 1,
    qs: open.map((q) => ({ id: q.id, text: q.text, why: q.why, options: q.options })),
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  if (encoded.length > MAX_PAYLOAD) return null;
  return `${CLIENT_PREFIX}${encoded}`;
}

export function decodeClientLink(hash: string): ClientLinkPayload | null {
  if (!hash.startsWith(CLIENT_PREFIX)) return null;
  const raw = hash.slice(CLIENT_PREFIX.length);
  if (!raw || raw.length > MAX_PAYLOAD) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(raw)) as Partial<ClientLinkPayload>;
    if (parsed.v !== 1 || !Array.isArray(parsed.qs) || parsed.qs.length === 0) return null;
    const qs = parsed.qs.filter(
      (q): q is ClientLinkPayload["qs"][number] =>
        typeof q?.id === "string" && q.id.length > 0 &&
        typeof q?.text === "string" && q.text.length > 0 &&
        typeof q?.why === "string" &&
        Array.isArray(q?.options) && q.options.every((o) => typeof o === "string"),
    );
    if (qs.length === 0) return null;
    return { v: 1, qs };
  } catch {
    return null;
  }
}

/**
 * Map a pasted client reply onto questions: a question is answered by the
 * longest of its options that appears byte-for-byte in the reply text.
 * Free text never maps (invariant 1b) — unanswered questions stay open.
 */
export function parseClientReply(
  brief: Brief,
  replyText: string,
): { questionId: string; option: string }[] {
  if (!replyText.trim()) return [];
  const out: { questionId: string; option: string }[] = [];
  for (const q of brief.questions) {
    if (q.answered) continue;
    const hit = q.options
      .filter((o) => o.length > 0 && replyText.includes(o))
      .sort((a, b) => b.length - a.length)[0];
    if (hit) out.push({ questionId: q.id, option: hit });
  }
  return out;
}

/** Fold a pasted client reply into the brief via the Honesty Loop pipeline. */
export function applyClientReply(brief: Brief, replyText: string, at?: string): Brief {
  let next = brief;
  for (const m of parseClientReply(brief, replyText)) {
    next = answerQuestion(next, m.questionId, m.option, replyText, undefined, at);
  }
  return next;
}

/** Numbered reply text the client view produces ("1. Fixed price\n2. …"). */
export function formatClientReply(
  payload: ClientLinkPayload,
  picks: Record<string, string>,
): string {
  return payload.qs
    .map((q, i) => (picks[q.id] ? `${i + 1}. ${picks[q.id]}` : null))
    .filter((line): line is string => line !== null)
    .join("\n");
}

export type { Question };
