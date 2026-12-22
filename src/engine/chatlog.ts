/**
 * Chat-export tolerance: WhatsApp/iMessage-style lines look like
 * "[12/12/26, 9:41 PM] Ramesh: Bhai website chahiye". The bracketed
 * timestamp + speaker prefix is chat chrome, not client requirement words —
 * left in place, timestamps become false deadlines and speaker names become
 * content. Blank the prefix with same-length spaces (offsets downstream
 * stay valid; the words themselves are untouched). Only bracketed,
 * digit-bearing prefixes (timestamps) qualify — ordinary "Note: …" lines
 * and citations like "[1] …" without a following speaker colon are kept.
 * Both speakers' words remain: choosing whose words count is a UI decision
 * scoped to R3, not something to guess here.
 */
const CHAT_PREFIX = /^\[[^\]\n]*\d[^\]\n]*\]\s*[^:\n]{0,40}:\s?/gm;

export function blankChatPrefixes(input: string): string {
  return input.replace(CHAT_PREFIX, (m) => " ".repeat(m.length));
}
