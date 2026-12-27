import type { BriefItem } from "../engine/types";

export interface QuoteVerdict {
  ready: boolean;
  /** Plain-language labels for the price-changing decisions still open. */
  openLabels: string[];
}

const PRICE_DECISION_LABELS: Record<string, string> = {
  "decision.budget": "Budget",
  "decision.pages": "Page count",
  "decision.features": "Key features",
  "decision.deadline": "Delivery date",
  "decision.acceptance": "Definition of done",
  "decision.payment": "Payment terms",
};

/**
 * P1-A6: plain-language "ready to quote?" verdict. Mirrors the items the
 * freelancer can already see (post-edit, post-answer) - no engine change.
 * Deterministic and pure.
 */
export function quoteVerdict(items: BriefItem[]): QuoteVerdict {
  const open: string[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    if (item.label === "confirmed") continue;
    // A value the client rejected ("Keep the first statement") is settled, not open.
    if (/^Client kept the other statement/.test(item.reason)) continue;
    let label: string | undefined;
    if (item.kind === "date") label = "Delivery date";
    else if (item.kind === "constraint") label = "Budget";
    else if (item.kind === "feature") label = "Key features";
    else if (item.kind === "decision") label = PRICE_DECISION_LABELS[item.id];
    if (!label || seen.has(label)) continue;
    seen.add(label);
    open.push(label);
  }
  return { ready: open.length === 0, openLabels: open };
}
