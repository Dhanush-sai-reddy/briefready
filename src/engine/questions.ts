import { LEXICON } from "./lexicon";
import type { BriefItem, Question, QuestionSource } from "./types";

const SOURCE_RANK: Record<QuestionSource, number> = {
  contradiction: 0,
  "vague-term": 1,
  missing: 2,
};

export function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** P5: quote the term with a little context, never the whole paragraph. */
function tightQuote(text: string, term: string, radius = 30): string {
  const i = text.toLowerCase().indexOf(term.toLowerCase());
  if (i === -1) return text;
  const s = Math.max(0, i - radius);
  const e = Math.min(text.length, i + term.length + radius);
  return `${s > 0 ? "…" : ""}${text.slice(s, e).trim()}${e < text.length ? "…" : ""}`;
}

/** Build questions, sort them, and attach the best question to each item. */
export function buildQuestions(items: BriefItem[], request: string): Question[] {
  const questions: Question[] = [];
  const byId = new Map(items.map((i) => [i.id, i]));

  // 1. One question per vague term, unblocking every item that carries it.
  const byTerm = new Map<string, BriefItem[]>();
  for (const item of items) {
    for (const term of item.vagueTerms) {
      const key = term.toLowerCase();
      const list = byTerm.get(key) ?? [];
      list.push(item);
      byTerm.set(key, list);
    }
  }
  for (const [key, list] of byTerm) {
    const def = LEXICON.vagueTerms.find((v) => v.terms.some((t) => t.toLowerCase() === key));
    const first = list[0];
    const shown = first.vagueTerms.find((t) => t.toLowerCase() === key) ?? key;
    // The quote must be the source phrase, never a generated item title.
    const sourceQuote = request.toLowerCase().includes(key)
      ? tightQuote(request, shown)
      : tightQuote(first.quote?.text ?? "", shown);
    const text = LEXICON.questionTemplates.vague
      .replace("{quote}", sourceQuote)
      .replace("{term}", shown)
      .replace("{replacement}", def?.replacement ?? "make it specific");
    questions.push({
      id: `q.vague.${slug(key)}`,
      text,
      why: def?.reason ?? "This word cannot be checked at delivery.",
      options: def ? [def.replacement] : [],
      priority: list.length,
      unblocks: list.map((i) => i.id),
      source: "vague-term",
    });
  }

  // 2. One question per conflict pair.
  const seenPairs = new Set<string>();
  for (const item of items) {
    for (const otherId of item.conflictsWith) {
      const key = [item.id, otherId].sort().join("--");
      if (seenPairs.has(key)) continue;
      seenPairs.add(key);
      const other = byId.get(otherId);
      if (!other) continue;
      const valuePair = /-alt(?:-\d+)?$/.test(item.id) || /-alt(?:-\d+)?$/.test(other.id);
      const text = LEXICON.questionTemplates.contradiction
        .replace("{quoteA}", item.quote?.text ?? item.title)
        .replace("{quoteB}", other.quote?.text ?? other.title);
      questions.push({
        id: `q.conflict.${slug(key)}`,
        text,
        why: valuePair
          ? "The request states two different values for the same thing - confirm which is right."
          : "The two statements cannot both be true, so one of them is wrong.",
        options: ["Keep the first statement", "Keep the second statement", "Neither - decide together"],
        priority: 2,
        unblocks: [item.id, otherId],
        source: "contradiction",
      });
    }
  }

  // 3. One question per missing (or mentioned-but-unsettled) decision.
  for (const item of items) {
    if (item.kind !== "decision" || item.label === "confirmed") continue;
    // A vague/conflict card may already ask about this decision; a missing
    // card for another decision listing it as a dependent must not block its own.
    if (questions.some((q) => q.source !== "missing" && q.unblocks.includes(item.id))) continue;
    const category = LEXICON.decisionCategories.find((c) => c.id === item.id);
    if (!category) continue;
    const dependents = items.filter((i) => i.dependsOn.includes(item.id)).map((i) => i.id);
    const unblocks = [item.id, ...dependents];
    const text = LEXICON.questionTemplates.missing
      .replace("{label}", category.label.toLowerCase())
      .replace("{question}", category.question.text);
    questions.push({
      id: category.question.id,
      text,
      why: category.why,
      options: category.options,
      priority: unblocks.length,
      unblocks,
      source: "missing",
    });
  }

  // 3b. One question per unclear date that no vague word already asks about
  // ("before Christmas", "by Friday", "next week"): the client must name a day.
  for (const item of items) {
    if (item.kind !== "date" || item.label !== "unclear") continue;
    if (item.conflictsWith.length > 0 || /^Superseded/.test(item.reason)) continue;
    if (questions.some((q) => q.unblocks.includes(item.id))) continue;
    questions.push({
      id: `q.date.${slug(item.id)}`,
      text: `You said "${item.quote?.text ?? item.title}". What calendar date is that?`,
      why: "A relative or partial date has no confirmed day and year - the exact date is a decision.",
      options: ["Within 1-2 weeks", "Within 3-4 weeks", "Fixed calendar date", "Flexible"],
      priority: 1,
      unblocks: [item.id],
      source: "vague-term",
    });
  }

  // 3c. An unclear concrete budget item ("budget zyada nahi hai", no amount
  // stated) has no missing-decision question: decision.budget is covered by
  // the budget item itself. Give the item the budget category question.
  for (const item of items) {
    if (item.id !== "constraint.budget" || item.label === "confirmed") continue;
    if (item.conflictsWith.length > 0 || /^Superseded/.test(item.reason)) continue;
    if (questions.some((q) => q.unblocks.includes(item.id))) continue;
    const category = LEXICON.decisionCategories.find((c) => c.id === "decision.budget");
    if (!category || questions.some((q) => q.id === category.question.id)) continue;
    const text = LEXICON.questionTemplates.missing
      .replace("{label}", category.label.toLowerCase())
      .replace("{question}", category.question.text);
    questions.push({
      id: category.question.id,
      text,
      why: category.why,
      options: category.options,
      priority: 1,
      unblocks: [item.id],
      source: "missing",
    });
  }

  // 3d. An approximate/hedged count ("About 10 pages") is unclear but often
  // has no vague-term question (about/around are extract-level hedges, not
  // vague terms). Ask once so the pack can settle it like any other decision.
  for (const item of items) {
    if (item.kind !== "feature" || item.label !== "unclear") continue;
    if (item.conflictsWith.length > 0 || !/approximate|hedges/i.test(item.reason)) continue;
    if (questions.some((q) => q.unblocks.includes(item.id))) continue;
    const pagesCategory = LEXICON.decisionCategories.find((c) => c.id === "decision.pages");
    const isPageish = /^feature\.(pages|sections|screens)$/.test(item.id);
    questions.push({
      id: `q.approx.${slug(item.id)}`,
      text: `You said "${item.title}". Is that number right, or will you give an exact count?`,
      why: "An approximate count moves the price - confirm it or replace it with an exact number.",
      options: isPageish && pagesCategory ? pagesCategory.options : ["Yes, use this number"],
      priority: 1,
      unblocks: [item.id],
      source: "missing",
    });
  }

  questions.sort(
    (a, b) =>
      b.priority - a.priority ||
      SOURCE_RANK[a.source] - SOURCE_RANK[b.source] ||
      a.id.localeCompare(b.id),
  );

  for (const item of items) {
    const best = questions.find((q) => q.unblocks.includes(item.id));
    if (best) item.questionId = best.id;
  }
  return questions;
}

/**
 * R3 Imp 3: re-rank the pack from the current item labels. A question's
 * priority is how many items it still has to unblock (confirmed items no
 * longer count); answered questions sink below open ones. Pure.
 */
export function rerankQuestions(questions: Question[], items: BriefItem[]): Question[] {
  const byId = new Map(items.map((i) => [i.id, i]));
  const next = questions.map((q) => {
    if (q.answered) return q;
    const open = q.unblocks.filter((id) => byId.get(id)?.label !== "confirmed").length;
    return { ...q, priority: open };
  });
  next.sort(
    (a, b) =>
      Number(Boolean(a.answered)) - Number(Boolean(b.answered)) ||
      b.priority - a.priority ||
      SOURCE_RANK[a.source] - SOURCE_RANK[b.source] ||
      a.id.localeCompare(b.id),
  );
  for (const item of items) item.questionId = undefined;
  for (const item of items) {
    const best = next.find((q) => !q.answered && q.unblocks.includes(item.id));
    if (best) item.questionId = best.id;
  }
  return next;
}
