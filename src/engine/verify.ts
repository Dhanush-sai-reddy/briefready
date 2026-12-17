import type { BriefItem } from "./types";

/**
 * Invariant 4: a confirmed item whose quote does not match the original
 * request byte-for-byte is demoted, never rendered as confirmed.
 */
export function demoteUnverified(items: BriefItem[], request: string): BriefItem[] {
  return items.map((item) => {
    if (item.label !== "confirmed" || !item.quote) return item;
    const ok =
      request.slice(item.quote.start, item.quote.end) === item.quote.text &&
      item.quote.text.length > 0;
    if (ok) return item;
    return {
      ...item,
      label: "unclear",
      reason: "quote-not-verified",
      detail: `${item.title} - details to be confirmed`,
    };
  });
}
