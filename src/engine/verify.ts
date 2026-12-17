import { foldText, type Normalized } from "./normalize";
import type { BriefItem, Evidence } from "./types";

function allSpans(haystack: string, needle: string): { start: number; end: number }[] {
  const spans: { start: number; end: number }[] = [];
  if (needle.length === 0) return spans;
  let i = haystack.indexOf(needle);
  while (i !== -1) {
    spans.push({ start: i, end: i + needle.length });
    i = haystack.indexOf(needle, i + 1);
  }
  return spans;
}

function demote(item: BriefItem, reason: string, extra: Partial<BriefItem> = {}): BriefItem {
  return {
    ...item,
    label: "unclear",
    reason,
    detail: `${item.title} - details to be confirmed`,
    ...extra,
  };
}

/**
 * Invariant 4: a confirmed item whose quote does not match the original
 * request byte-for-byte is demoted, never rendered as confirmed.
 * Utkarsh rule: a quote that occurs more than once is ambiguous -> demote,
 * and keep every span so the UI can show the alternatives.
 */
export function demoteUnverified(items: BriefItem[], request: string, normalized: Normalized): BriefItem[] {
  return items.map((item) => {
    if (item.label !== "confirmed" || !item.quote) return item;

    const exact =
      request.slice(item.quote.start, item.quote.end) === item.quote.text && item.quote.text.length > 0;
    if (!exact) return demote(item, "quote-not-verified");

    const spans = allSpans(
      normalized.text.toLowerCase(),
      foldText(item.quote.text).toLowerCase(),
    );
    if (spans.length > 1) {
      const quoteSpans: Evidence[] = spans.map((s) => normalized.toOriginal(s.start, s.end));
      return demote(item, "quoted phrase appears more than once - confirm which one", { quoteSpans });
    }
    return item;
  });
}
