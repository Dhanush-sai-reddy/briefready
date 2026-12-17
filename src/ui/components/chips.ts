import type { BriefItem } from "../../engine/types";

export function labelChip(label: BriefItem["label"]): string {
  if (label === "confirmed") return "bg-emerald-100 text-emerald-800 border-emerald-300";
  if (label === "unclear") return "bg-amber-100 text-amber-800 border-amber-300";
  return "bg-rose-100 text-rose-800 border-rose-300";
}

export function labelText(label: BriefItem["label"]): string {
  if (label === "confirmed") return "Confirmed";
  if (label === "unclear") return "Unclear";
  return "Missing";
}
