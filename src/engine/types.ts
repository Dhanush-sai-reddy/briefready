export type Label = "confirmed" | "unclear" | "missing";

export type ItemKind =
  | "deliverable"
  | "feature"
  | "constraint"
  | "date"
  | "responsibility"
  | "decision";

export interface Evidence {
  text: string;
  start: number;
  end: number;
}

export type ItemProvenanceSource = "request" | "reply" | "assumption" | "edit";

/** Where an item's current label rests. `quote` stays the request span;
 *  a reply-derived label carries its own byte-verified span into the reply
 *  text (invariant 1b) and must never borrow the request quote. */
export interface ItemProvenance {
  source: ItemProvenanceSource;
  evidence?: Evidence;
  replyId?: string;
  at?: string;
}

export interface BriefItem {
  id: string;
  kind: ItemKind;
  label: Label;
  title: string;
  detail: string;
  quote?: Evidence;
  quoteSpans?: Evidence[];
  reason: string;
  vagueTerms: string[];
  dependsOn: string[];
  conflictsWith: string[];
  questionId?: string;
  provenance?: ItemProvenance;
  /** True for excluded deliverables/features ("Don't need login"). */
  negative?: boolean;
}

export type QuestionSource = "missing" | "contradiction" | "vague-term";

export interface Question {
  id: string;
  text: string;
  why: string;
  options: string[];
  priority: number;
  unblocks: string[];
  source: QuestionSource;
  /** True once a client reply answered this card; open cards are `!answered`. */
  answered?: boolean;
}

/** Undo snapshot of the item fields an answer can change (for reply-path replay). */
export interface ItemUndo {
  label: Label;
  detail: string;
  reason: string;
  vagueTerms: string[];
  conflictsWith: string[];
  questionId?: string;
  provenance?: ItemProvenance;
}

/** One client answer. Invariant 1b: `evidence.text === option` and
 *  `replyText.slice(evidence.start, evidence.end) === option`. */
export interface LedgerEntry {
  id: string;
  questionId: string;
  option: string;
  replyText: string;
  evidence: Evidence;
  /** Items whose label this answer set to confirmed. */
  itemIds: string[];
  at?: string;
  /** Internal: item snapshots so challengeLabel can undo without re-analysis. */
  undo?: Record<string, ItemUndo>;
}

export interface BriefStats {
  confirmed: number;
  unclear: number;
  missing: number;
  coverage: number;
  quotesVerified: number;
  quotesRejected: number;
  multipleMatchDemotions: number;
  /** Private details (email/phone/UPI) hidden on-device before analysis. */
  piiMasked?: number;
}

export interface UnmatchedClause {
  id: string;
  text: string;
  start: number;
  end: number;
}

export interface Brief {
  request: string;
  items: BriefItem[];
  questions: Question[];
  stats: BriefStats;
  message?: string;
  /** Client answers that flipped labels. Empty/absent before any reply. */
  ledger?: LedgerEntry[];
  /** Clauses that matched no item and no vague term (never silently dropped). */
  unmatched?: UnmatchedClause[];
}

export interface Segment {
  text: string;
  start: number;
  end: number;
}
