import type { BriefItem, BriefStats } from "./types";

export function computeStats(items: BriefItem[]): BriefStats {
  const confirmed = items.filter((i) => i.label === "confirmed").length;
  const unclear = items.filter((i) => i.label === "unclear").length;
  const missing = items.filter((i) => i.label === "missing").length;
  const total = items.length;
  const coverage = total === 0 ? 0 : Math.round((confirmed / total) * 100);
  return { confirmed, unclear, missing, coverage };
}
