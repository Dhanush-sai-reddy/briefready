import { analyze } from "./analyze";
import { computeStats } from "./coverage";
import { LEXICON } from "./lexicon";
import { foldText } from "./normalize";
import { rerankQuestions, slug } from "./questions";
import type {
  Brief,
  BriefItem,
  Evidence,
  ItemProvenance,
  ItemProvenanceSource,
  ItemUndo,
  Label,
  LedgerEntry,
  Question,
} from "./types";

export type ChallengeVerdict = "depended" | "independent";

/** Where the answer's span points: `{start,end}` into replyText, or an Evidence. */
export type AnswerSpan = { start: number; end: number } | Evidence;

export interface ChallengeResult {
  itemId: string;
  before: BriefItem;
  after: BriefItem | null;
  /** Re-run preview (masked request or replayed replies). Never mutates `brief`. */
  afterBrief: Brief;
  verdict: ChallengeVerdict;
  /** What was removed. For `removedSource === "reply"` offsets index the reply buffer. */
  removedQuote: Evidence | null;
  /** All request spans masked (empty on the reply path). */
  removedSpans: Evidence[];
  removedSource: ItemProvenanceSource;
  note: string;
}

export interface SelfAuditEntry {
  itemId: string;
  before: Label;
  after: Label | null;
  verdict: ChallengeVerdict;
  removedQuote: Evidence | null;
}

export interface SelfAuditResult {
  entries: SelfAuditEntry[];
  total: number;
  collapsed: number;
  independent: number;
  /** Computed from the entries, e.g. "3 of 8 request-backed labels collapsed without their quote; 1 independent". */
  summary: string;
}

function normEntity(s: string): string {
  return foldText(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function copyEvidence(e: Evidence): Evidence {
  return { text: e.text, start: e.start, end: e.end };
}

function undoOf(item: BriefItem): ItemUndo {
  const undo: ItemUndo = {
    label: item.label,
    detail: item.detail,
    reason: item.reason,
    vagueTerms: [...item.vagueTerms],
    conflictsWith: [...item.conflictsWith],
  };
  if (item.questionId !== undefined) undo.questionId = item.questionId;
  if (item.provenance) {
    undo.provenance = {
      ...item.provenance,
      ...(item.provenance.evidence ? { evidence: copyEvidence(item.provenance.evidence) } : {}),
    };
  }
  return undo;
}

/** Invariant 1b: the reply evidence must be the exact option text inside replyText. */
function replyEvidence(option: string, replyText: string, span?: AnswerSpan | null): Evidence | null {
  if (typeof option !== "string" || option.length === 0) return null;
  if (typeof replyText !== "string") return null;
  if (span) {
    const { start, end } = span;
    if (!Number.isInteger(start) || !Number.isInteger(end)) return null;
    if (start < 0 || end > replyText.length || end - start !== option.length) return null;
    if (replyText.slice(start, end) !== option) return null;
    if ("text" in span && span.text !== option) return null;
    return { text: option, start, end };
  }
  const at = replyText.indexOf(option);
  if (at === -1) return null;
  return { text: option, start: at, end: at + option.length };
}

/**
 * Answer a question card as the client. Pure: returns a new Brief, never
 * mutates the input. v1 is chip-only — `option` must be one of the question's
 * options and must appear byte-for-byte in `replyText` (invariant 1b); free
 * text is never mapped to an item. Invalid input returns the brief unchanged.
 */
export function answerQuestion(
  brief: Brief,
  questionId: string,
  option: string,
  replyText: string,
  span?: AnswerSpan | null,
  at?: string,
): Brief {
  const question = brief.questions.find((q) => q.id === questionId);
  if (!question || question.answered) return brief;
  if (!question.options.includes(option)) return brief;
  const evidence = replyEvidence(option, replyText, span);
  if (!evidence) return brief;

  const items = brief.items.map((i) => ({ ...i }));
  const byId = new Map(items.map((i) => [i.id, i]));
  const undo: Record<string, ItemUndo> = {};
  const touch = (item: BriefItem) => {
    if (!(item.id in undo)) undo[item.id] = undoOf(item);
  };

  const entryId = `reply:${question.id}`;
  const replyProvenance = (): ItemProvenance => ({
    source: "reply",
    evidence: copyEvidence(evidence),
    replyId: entryId,
    ...(at ? { at } : {}),
  });
  const flipped: string[] = [];
  const confirm = (item: BriefItem, detail?: string, reason?: string, dropTerm?: string) => {
    touch(item);
    item.label = "confirmed";
    item.detail = detail ?? `${item.title}: ${option}`;
    item.reason = reason ?? "Confirmed from the client's reply - not quoted in the original request.";
    item.provenance = replyProvenance();
    if (dropTerm !== undefined) {
      item.vagueTerms = item.vagueTerms.filter((t) => slug(t) !== dropTerm);
    }
    flipped.push(item.id);
  };

  if (question.source === "missing") {
    const category = LEXICON.decisionCategories.find((c) => c.question.id === question.id);
    const target = category ? byId.get(category.id) : undefined;
    if (target && target.label !== "confirmed") confirm(target);
    else if (category?.id === "decision.budget") {
      // decision.budget is covered by the concrete budget item, so the
      // budget question settles that item instead (no conflicted budget).
      const budget = byId.get("constraint.budget");
      if (budget && budget.label !== "confirmed" && budget.conflictsWith.length === 0) confirm(budget);
    } else {
      // Category-less missing questions (approx-count §3d): settle the item
      // the question unblocks, if it is still open and unconflicted.
      const item = byId.get(question.unblocks[0] ?? "");
      if (item && item.label !== "confirmed" && item.conflictsWith.length === 0) confirm(item);
    }
  } else if (question.source === "vague-term") {
    const dateQuestion = question.id.startsWith("q.date.");
    const suffix = question.id.startsWith("q.vague.") ? question.id.slice("q.vague.".length) : "";
    for (const id of question.unblocks) {
      const item = byId.get(id);
      if (!item || item.label === "confirmed") continue;
      const carries = dateQuestion
        ? item.kind === "date" && !/^Superseded/.test(item.reason)
        : suffix
          ? item.vagueTerms.some((t) => slug(t) === suffix)
          : item.vagueTerms.length > 0;
      if (!carries) continue;
      // A contradiction must be answered on its own card, not by settling a vague word.
      if (item.conflictsWith.length > 0) continue;
      if (/^(Contradicts|Client kept|Client says neither)/.test(item.reason)) continue;
      confirm(item, undefined, undefined, dateQuestion ? undefined : suffix || undefined);
    }
  } else if (question.source === "contradiction") {
    const first = byId.get(question.unblocks[0] ?? "");
    const second = byId.get(question.unblocks[1] ?? "");
    if (first && second) {
      touch(first);
      touch(second);
      first.conflictsWith = first.conflictsWith.filter((x) => x !== second.id);
      second.conflictsWith = second.conflictsWith.filter((x) => x !== first.id);
      if (/^Keep the first/i.test(option)) {
        second.label = "unclear";
        second.reason = `Client kept the other statement ("${first.quote?.text ?? first.title}").`;
        confirm(first, first.title, "Confirmed from the client's reply - the client kept this statement.");
      } else if (/^Keep the second/i.test(option)) {
        first.label = "unclear";
        first.reason = `Client kept the other statement ("${second.quote?.text ?? second.title}").`;
        confirm(second, second.title, "Confirmed from the client's reply - the client kept this statement.");
      } else {
        first.label = "unclear";
        second.label = "unclear";
        first.reason = "Client says neither statement is right - decide together.";
        second.reason = "Client says neither statement is right - decide together.";
      }
    }
  }

  const marked: Question[] = brief.questions.map((q) =>
    q.id === question.id ? { ...q, answered: true } : q,
  );
  // R3 Imp 3: live re-rank - confirmed items stop counting toward priority and
  // the answered card sinks below the open pack.
  const questions = rerankQuestions(marked, items);
  const entry: LedgerEntry = {
    id: entryId,
    questionId: question.id,
    option,
    replyText,
    evidence: copyEvidence(evidence),
    itemIds: flipped,
    ...(at ? { at } : {}),
    ...(Object.keys(undo).length > 0 ? { undo } : {}),
  };
  return {
    ...brief,
    items,
    questions,
    ledger: [...(brief.ledger ?? []), entry],
    stats: computeStats(items),
  };
}

function matchItem(brief: Brief, before: BriefItem): BriefItem | null {
  const byId = brief.items.find((i) => i.id === before.id);
  if (byId) return byId;
  const title = normEntity(before.title);
  return (
    brief.items.find((i) => i.kind === before.kind && normEntity(i.title) === title) ?? null
  );
}

/** Mask same-length spans with spaces so every other offset survives. */
function maskSpans(request: string, spans: Evidence[]): string {
  const chars = request.split("");
  for (const s of spans) {
    for (let i = s.start; i < s.end && i < chars.length; i++) chars[i] = " ";
  }
  return chars.join("");
}

function spansToMask(item: BriefItem, request: string): Evidence[] {
  const spans: Evidence[] = [];
  const add = (start: number, end: number) => {
    if (end <= start || start < 0 || end > request.length) return;
    if (spans.some((x) => x.start === start && x.end === end)) return;
    spans.push({ text: request.slice(start, end), start, end });
  };
  for (const s of item.quoteSpans ?? []) add(s.start, s.end);
  if (item.quote) {
    // Mask ALL occurrences of the quoted phrase, not only the recorded span.
    let i = request.indexOf(item.quote.text);
    while (i !== -1) {
      add(i, i + item.quote.text.length);
      i = request.indexOf(item.quote.text, i + 1);
    }
    add(item.quote.start, item.quote.end);
  }
  return spans.sort((a, b) => a.start - b.start);
}

function noEvidenceResult(
  before: BriefItem,
  brief: Brief,
  source: ItemProvenanceSource,
  note: string,
): ChallengeResult {
  return {
    itemId: before.id,
    before,
    after: before,
    afterBrief: brief,
    verdict: "independent",
    removedQuote: null,
    removedSpans: [],
    removedSource: source,
    note,
  };
}

function challengeRequest(brief: Brief, before: BriefItem): ChallengeResult {
  const spans = spansToMask(before, brief.request);
  const removedQuote = before.quote ?? spans[0] ?? null;
  if (spans.length === 0 || !removedQuote) {
    return noEvidenceResult(before, brief, "request", "This label has no quote evidence to remove.");
  }
  const masked = maskSpans(brief.request, spans);
  const maskedBrief = analyze(masked);
  // Replies already given stay accepted in the preview; only the quote is removed.
  let afterBrief = maskedBrief;
  for (const e of brief.ledger ?? []) {
    afterBrief = answerQuestion(afterBrief, e.questionId, e.option, e.replyText, e.evidence, e.at);
  }
  const after = matchItem(afterBrief, before);
  const survived = after !== null && after.label === before.label;
  const verdict: ChallengeVerdict = survived ? "independent" : "depended";
  const note =
    verdict === "depended"
      ? `This label rested on "${removedQuote.text}" at chars ${removedQuote.start}-${removedQuote.end}. Without that quote it falls from ${before.label} to ${after ? after.label : "missing"}.`
      : `The label survives without "${removedQuote.text}" - it is supported elsewhere in the request.`;
  return {
    itemId: before.id,
    before,
    after,
    afterBrief,
    verdict,
    removedQuote,
    removedSpans: spans,
    removedSource: "request",
    note,
  };
}

function restoreItem(item: BriefItem, u: ItemUndo): BriefItem {
  const restored: BriefItem = {
    ...item,
    label: u.label,
    detail: u.detail,
    reason: u.reason,
    vagueTerms: [...u.vagueTerms],
    conflictsWith: [...u.conflictsWith],
  };
  if (u.questionId === undefined) delete restored.questionId;
  else restored.questionId = u.questionId;
  if (u.provenance === undefined) delete restored.provenance;
  else {
    restored.provenance = {
      ...u.provenance,
      ...(u.provenance.evidence ? { evidence: copyEvidence(u.provenance.evidence) } : {}),
    };
  }
  return restored;
}

function challengeReply(brief: Brief, before: BriefItem): ChallengeResult {
  const entries = brief.ledger ?? [];
  const targetIndex = entries.findIndex((e) => e.id === before.provenance?.replyId);
  if (targetIndex === -1) {
    return noEvidenceResult(
      before,
      brief,
      "reply",
      "No ledger entry backs this reply label - nothing to remove.",
    );
  }
  const target = entries[targetIndex];

  // 1. Undo every recorded answer (reverse order) to recover the request-only baseline.
  let items = brief.items.map((i) => ({ ...i }));
  for (const entry of [...entries].reverse()) {
    if (!entry.undo) continue;
    items = items.map((i) => (entry.undo![i.id] ? restoreItem(i, entry.undo![i.id]) : i));
  }
  const answeredIds = new Set(entries.map((e) => e.questionId));
  const baseQuestions: Question[] = brief.questions.map((q) => {
    if (!answeredIds.has(q.id)) return q;
    const { answered: _answered, ...rest } = q;
    return rest;
  });
  const remaining = entries.filter((_, idx) => idx !== targetIndex);

  // 2. Drop the challenged answer, then replay the rest through answerQuestion.
  let afterBrief: Brief = {
    ...brief,
    items,
    questions: baseQuestions,
    ledger: [],
    stats: computeStats(items),
  };
  for (const e of remaining) {
    afterBrief = answerQuestion(afterBrief, e.questionId, e.option, e.replyText, e.evidence, e.at);
  }

  const after = afterBrief.items.find((i) => i.id === before.id) ?? matchItem(afterBrief, before);
  const survived = after !== null && after.label === before.label;
  const verdict: ChallengeVerdict = survived ? "independent" : "depended";
  const removedQuote = copyEvidence(target.evidence);
  const at = target.at ? ` (${target.at})` : "";
  const note =
    verdict === "depended"
      ? `This label rests on the client's reply, not on the original request. Removing the answer "${target.option}"${at} returns it to ${after ? after.label : "missing"}.`
      : `The label survives without the reply answer "${target.option}" - it is supported elsewhere.`;
  return {
    itemId: before.id,
    before,
    after,
    afterBrief,
    verdict,
    removedQuote,
    removedSpans: [],
    removedSource: "reply",
    note,
  };
}

/**
 * Challenge one label: remove the evidence it rests on and re-run. Pure and
 * non-mutating. Two separate paths:
 *  - request-backed: mask ALL quote spans in the request (same length) and
 *    re-run analyze();
 *  - reply-backed: remove the answer + ledger entry and replay remaining
 *    answers through answerQuestion (the request is never re-run).
 * Verdicts are about dependence, not truth: `depended` when the item
 * disappears or its label changes; `independent` when the label survives.
 */
export function challengeLabel(brief: Brief, itemId: string): ChallengeResult | null {
  const before = brief.items.find((i) => i.id === itemId);
  if (!before) return null;
  const source: ItemProvenanceSource = before.provenance?.source ?? "request";
  if (source === "reply") return challengeReply(brief, before);
  if (source === "assumption" || source === "edit") {
    return noEvidenceResult(
      before,
      brief,
      source,
      `This label rests on a recorded ${source}, not on a quote - nothing to remove.`,
    );
  }
  return challengeRequest(brief, before);
}

/**
 * Run the self-audit: challenge every request-backed label in turn and count
 * the result. The counter is computed from the audit entries, never pre-printed;
 * independent labels are reported but never enter the numerator.
 */
export function runSelfAudit(brief: Brief): SelfAuditResult {
  const entries: SelfAuditEntry[] = [];
  for (const item of brief.items) {
    const source = item.provenance?.source ?? "request";
    if (source !== "request") continue;
    if (!item.quote && !(item.quoteSpans && item.quoteSpans.length > 0)) continue;
    const result = challengeLabel(brief, item.id);
    if (!result) continue;
    entries.push({
      itemId: item.id,
      before: item.label,
      after: result.after ? result.after.label : null,
      verdict: result.verdict,
      removedQuote: result.removedQuote,
    });
  }
  const collapsed = entries.filter((e) => e.verdict === "depended").length;
  const independent = entries.length - collapsed;
  return {
    entries,
    total: entries.length,
    collapsed,
    independent,
    summary: `${collapsed} of ${entries.length} request-backed labels collapsed without their quote; ${independent} independent`,
  };
}
