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
}

export interface BriefStats {
  confirmed: number;
  unclear: number;
  missing: number;
  coverage: number;
  quotesVerified: number;
  quotesRejected: number;
  multipleMatchDemotions: number;
}

export interface Brief {
  request: string;
  items: BriefItem[];
  questions: Question[];
  stats: BriefStats;
  message?: string;
}

export interface Segment {
  text: string;
  start: number;
  end: number;
}
