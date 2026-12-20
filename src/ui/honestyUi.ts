import type { ChallengeResult, SelfAuditResult } from "../engine/honesty";
import type { Brief, BriefItem, Evidence, Question } from "../engine/types";

/** One answered client question, ready for a transcript row. */
export interface TranscriptRow {
  questionId: string;
  option: string;
  at?: string;
  evidence: Evidence;
  itemIds: string[];
}

/** Where a label rests. `request` = a quoted span of the original request,
 *  `reply` = an answer the client gave (never a request quote). */
export interface ProvenanceChip {
  label: string;
  tone: "request" | "reply";
  detail?: string;
}

/** A neutral description of one challenge result. Never claims truth. */
export interface ChallengeView {
  verdict: "depended" | "independent";
  headline: string;
  detail: string;
  quote: string | null;
  labelChange: string;
}

/** The self-audit, rendered from the computed result. */
export interface AuditView {
  headline: string;
  entries: { itemId: string; verdict: string; quote: string | null }[];
}

/** Questions the client still has to answer. Answered cards leave this list. */
export function openQuestions(brief: Brief): Question[] {
  return brief.questions.filter((q) => !q.answered);
}

/** Questions already answered by the client, in brief order. */
export function answeredQuestions(brief: Brief): Question[] {
  return brief.questions.filter((q) => q.answered);
}

/** The answer history, oldest first. Empty before the first reply. */
export function answerTranscript(brief: Brief): TranscriptRow[] {
  return (brief.ledger ?? []).map((e) => ({
    questionId: e.questionId,
    option: e.option,
    ...(e.at ? { at: e.at } : {}),
    evidence: e.evidence,
    itemIds: [...e.itemIds],
  }));
}

/** The provenance chip for one item, or null when the item has no evidence. */
export function provenanceChip(item: BriefItem): ProvenanceChip | null {
  if (item.provenance?.source === "reply") {
    return {
      label: "From client reply",
      tone: "reply",
      ...(item.provenance.at ? { detail: item.provenance.at } : {}),
    };
  }
  if (item.quote) return { label: "Quoted in request", tone: "request" };
  return null;
}

/** Copy for one challenge preview: dependence, not truth. */
export function challengeView(result: ChallengeResult): ChallengeView {
  const labelChange = `${result.before.label} → ${result.after ? result.after.label : "missing"}`;
  return {
    verdict: result.verdict,
    headline:
      result.verdict === "depended"
        ? "Depends on this quote"
        : "Survives without this quote",
    detail: result.note,
    quote: result.removedQuote?.text ?? null,
    labelChange,
  };
}

/** The audit panel: the computed counter plus one row per challenged label. */
export function auditView(audit: SelfAuditResult): AuditView {
  return {
    headline: audit.summary,
    entries: audit.entries.map((e) => ({
      itemId: e.itemId,
      verdict: e.verdict,
      quote: e.removedQuote?.text ?? null,
    })),
  };
}
