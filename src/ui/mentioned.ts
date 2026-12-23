import type { BriefItem } from "../engine/types";

/**
 * Explicit "did the client mention it?" checklist. The tree encodes this
 * implicitly (Missing = not mentioned); this surface states it in plain
 * words per slot, with the client's own quote where mentioned — the
 * fastest way for a judge or client to see the gaps at a glance.
 */
export type MentionStatus = "mentioned" | "vague" | "not-mentioned" | "assumed";

export interface MentionSlot {
  id: string;
  label: string;
  status: MentionStatus;
  /** Short verbatim evidence when mentioned/vague. */
  evidence?: string;
  itemId?: string;
}

interface SlotDef {
  id: string;
  label: string;
  match: (i: BriefItem) => boolean;
}

const SLOTS: SlotDef[] = [
  {
    id: "deliverables",
    label: "Deliverables",
    match: (i) => i.kind === "deliverable" || i.kind === "feature",
  },
  {
    id: "pages",
    label: "Pages / sections",
    match: (i) => /^feature\.(pages|sections|screens)$/.test(i.id) || i.id === "decision.pages",
  },
  {
    id: "budget",
    label: "Budget",
    match: (i) => i.id === "constraint.budget" || i.id === "decision.budget",
  },
  {
    id: "deadline",
    label: "Deadline",
    match: (i) => i.id === "date.deadline" || i.id === "decision.deadline",
  },
  {
    id: "content",
    label: "Content owner",
    match: (i) => i.kind === "responsibility" || i.id === "decision.content-owner",
  },
  {
    id: "payment",
    label: "Payment",
    match: (i) => i.id === "decision.payment",
  },
  {
    id: "acceptance",
    label: "Definition of done",
    match: (i) => i.id === "decision.acceptance",
  },
];

export function mentionedSlots(items: BriefItem[], accepted: string[]): MentionSlot[] {
  return SLOTS.map((slot) => {
    const found = items.filter(slot.match);
    // Best evidence wins: confirmed > unclear > missing; assumed beats all.
    const assumed = found.find((i) => accepted.includes(i.id));
    if (assumed) {
      return { id: slot.id, label: slot.label, status: "assumed" as const, itemId: assumed.id, evidence: assumed.quote?.text };
    }
    const best =
      found.find((i) => i.label === "confirmed") ?? found.find((i) => i.label === "unclear");
    if (!best) return { id: slot.id, label: slot.label, status: "not-mentioned" as const };
    return {
      id: slot.id,
      label: slot.label,
      status: best.label === "confirmed" ? ("mentioned" as const) : ("vague" as const),
      evidence: best.quote?.text,
      itemId: best.id,
    };
  });
}
