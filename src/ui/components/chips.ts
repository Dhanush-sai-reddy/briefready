import type { BriefItem } from "../../engine/types";

/** Ledger stamps (DESIGN.md): flat white, coloured border+ink, mono uppercase in use. */
export function labelChip(label: BriefItem["label"]): string {
  if (label === "confirmed") return "border-emerald-700 bg-white text-emerald-900";
  if (label === "unclear") return "border-amber-700 bg-white text-amber-900";
  return "border-rose-700 bg-white text-rose-900";
}

export function labelText(label: BriefItem["label"]): string {
  if (label === "confirmed") return "Confirmed";
  if (label === "unclear") return "Unclear";
  return "Missing";
}
