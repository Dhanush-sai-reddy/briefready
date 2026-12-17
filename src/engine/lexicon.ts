import raw from "../../lexicon.json";

export interface VagueTermDef {
  id: string;
  terms: string[];
  category: string;
  replacement: string;
  reason: string;
}

export interface DeliverableDef {
  id: string;
  match: string[];
}

export interface DecisionCategory {
  id: string;
  label: string;
  patterns: string[];
  valuePatterns: string[];
  dependsOn: string[];
  why: string;
  options: string[];
  question: { id: string; text: string };
}

export interface Lexicon {
  version: string;
  vagueTerms: VagueTermDef[];
  deliverableNouns: DeliverableDef[];
  countNouns: string[];
  countPatterns: { id: string; regex: string; approx?: boolean }[];
  datePatterns: { id: string; regex: string }[];
  durationPatterns: { id: string; regex: string }[];
  relativeDatePatterns: { id: string; regex: string }[];
  amountPatterns: string[];
  responsibilityPatterns: { id: string; regex: string }[];
  negativePatterns: { id: string; regex: string }[];
  decisionCategories: DecisionCategory[];
  questionTemplates: { missing: string; vague: string; contradiction: string };
  priorityOrder: string[];
}

export const LEXICON = raw as Lexicon;

const allIds = [
  ...LEXICON.vagueTerms.map((v) => v.id),
  ...LEXICON.deliverableNouns.map((d) => d.id),
  ...LEXICON.decisionCategories.map((d) => d.id),
];
if (new Set(allIds).size !== allIds.length) {
  throw new Error("lexicon: duplicate ids");
}

const regexSources = [
  ...LEXICON.countPatterns.map((p) => p.regex),
  ...LEXICON.datePatterns.map((p) => p.regex),
  ...LEXICON.durationPatterns.map((p) => p.regex),
  ...LEXICON.relativeDatePatterns.map((p) => p.regex),
  ...LEXICON.amountPatterns,
  ...LEXICON.responsibilityPatterns.map((p) => p.regex),
  ...LEXICON.negativePatterns.map((p) => p.regex),
  ...LEXICON.decisionCategories.flatMap((d) => [...d.patterns, ...d.valuePatterns]),
];
for (const source of regexSources) {
  try {
    new RegExp(source, "gi");
  } catch {
    throw new Error(`lexicon: invalid regex ${source}`);
  }
}

export function priorityOf(decisionId: string): number {
  const i = LEXICON.priorityOrder.indexOf(decisionId);
  return i === -1 ? LEXICON.priorityOrder.length : i;
}
