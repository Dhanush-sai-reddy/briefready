import type { BriefItem, BriefStats } from "./types";

export function computeStats(items: BriefItem[]): BriefStats {
  const confirmed = items.filter((i) => i.label === "confirmed").length;
  const unclear = items.filter((i) => i.label === "unclear").length;
  const missing = items.filter((i) => i.label === "missing").length;
  const total = items.length;
  const coverage = total === 0 ? 0 : Math.round((confirmed / total) * 100);
  const quotesVerified = items.filter((i) => i.label === "confirmed" && i.quote).length;
  const quotesRejected = items.filter((i) => i.reason === "quote-not-verified").length;
  const multipleMatchDemotions = items.filter((i) =>
    i.reason.startsWith("quoted phrase appears more than once"),
  ).length;
  return { confirmed, unclear, missing, coverage, quotesVerified, quotesRejected, multipleMatchDemotions };
}
