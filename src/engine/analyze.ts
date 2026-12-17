import { LEXICON } from "./lexicon";
import { normalize } from "./normalize";
import { segmentAt } from "./segment";
import { extract } from "./extract";
import { findVagueTerms, vagueTermsInSegment } from "./vague";
import { findConflicts } from "./contradictions";
import { linkGraph } from "./graph";
import { buildQuestions } from "./questions";
import { computeStats } from "./coverage";
import { demoteUnverified } from "./verify";
import type { Brief, BriefItem } from "./types";

const HEDGE_ID = "vague.hedge";

function vagueDefOf(term: string) {
  return LEXICON.vagueTerms.find((v) => v.terms.some((t) => t.toLowerCase() === term.toLowerCase()));
}

/** Pure, deterministic: same request in, same Brief out. No DOM, no network. */
export function analyze(request: string): Brief {
  const { text, toOriginal } = normalize(request);
  const { candidates, segments } = extract(text);
  const vagueHits = findVagueTerms(text, segments);
  const hasDeliverable = candidates.some((c) => c.kind === "deliverable" || c.kind === "feature");
  const hasVague = vagueHits.length > 0;
  const items: BriefItem[] = [];

  for (const c of candidates) {
    const seg = segmentAt(segments, c.span.start);
    const vague = vagueTermsInSegment(vagueHits, seg).map((v) => v.term);
    const quote = toOriginal(c.span.start, c.span.end);
    const base = {
      id: c.id,
      kind: c.kind,
      title: c.title,
      quote,
      vagueTerms: [...new Set(vague)],
      dependsOn: [] as string[],
      conflictsWith: [] as string[],
    };

    if (c.kind === "deliverable") {
      const hasConcrete = candidates.some(
        (o) =>
          o !== c &&
          (o.kind === "date" || o.kind === "responsibility" || o.kind === "feature" || o.kind === "constraint"),
      );
      const label = c.negative || !hasConcrete ? "unclear" : "confirmed";
      items.push({
        ...base,
        label,
        detail: label === "confirmed" ? `${c.title} as specified` : `${c.title} - details to be confirmed`,
        reason: c.negative
          ? "Excluded in one place, assumed in another."
          : !hasConcrete
            ? "Named, but the request does not say what it must contain."
            : "Named with concrete details in the request.",
      });
    } else if (c.kind === "feature") {
      const hedged = vague.some((t) => vagueDefOf(t)?.id === HEDGE_ID);
      const label = c.negative || c.approx || hedged ? "unclear" : "confirmed";
      items.push({
        ...base,
        label,
        detail: label === "confirmed" ? c.title : `${c.title} - details to be confirmed`,
        reason: c.negative
          ? "The request says it is not wanted."
          : c.approx
            ? "Only an approximate amount is stated."
            : hedged
              ? "The request hedges on it."
              : "Stated explicitly.",
      });
    } else if (c.kind === "constraint") {
      const hasAmount = /\d/.test(seg?.text ?? "");
      const label = vague.length > 0 || !hasAmount ? "unclear" : "confirmed";
      items.push({
        ...base,
        label,
        detail: label === "confirmed" ? c.title : `${c.title} - amount to be confirmed`,
        reason:
          vague.length > 0
            ? "No amount is given - only a vague word."
            : !hasAmount
              ? "No amount is given."
              : "Amount stated.",
      });
    } else {
      items.push({
        ...base,
        label: "confirmed",
        detail: c.title,
        reason: "Stated explicitly.",
      });
    }
  }

  // Open decisions. Suppressed when a specific item already answers them,
  // and only emitted when the request is recognisably a project request.
  const covered = new Set<string>();
  for (const c of candidates) {
    if (c.id === "date.deadline") covered.add("decision.deadline");
    if (c.id === "constraint.budget") covered.add("decision.budget");
    if (c.kind === "responsibility") covered.add("decision.content-owner");
    if (c.kind === "feature") covered.add("decision.features");
    if (c.kind === "feature" && /^feature\.(sections|pages|screens)$/.test(c.id)) covered.add("decision.pages");
  }
  if (hasDeliverable || hasVague) {
    for (const cat of LEXICON.decisionCategories) {
      if (covered.has(cat.id)) continue;
      // A matched deliverable already answers "what is this project?".
      if (cat.id === "decision.project-goal" && hasDeliverable) continue;
      const categoryKey = cat.id.replace("decision.", "");
      const relatedVague = vagueHits.filter((h) => h.def.category === categoryKey).map((h) => h.term);
      items.push({
        id: cat.id,
        kind: "decision",
        label: "missing",
        title: cat.label,
        detail: "To be confirmed",
        reason: `The request does not settle ${cat.label.toLowerCase()}.`,
        vagueTerms: relatedVague,
        dependsOn: [],
        conflictsWith: [],
      });
    }
  }

  // Contradictions demote both sides.
  const pairs = findConflicts(items);
  for (const { a, b } of pairs) {
    const ia = items.find((i) => i.id === a);
    const ib = items.find((i) => i.id === b);
    if (!ia || !ib) continue;
    for (const [x, y] of [[ia, ib], [ib, ia]] as const) {
      x.label = "unclear";
      x.detail = `${x.title} - details to be confirmed`;
      x.reason = `Contradicts "${y.quote?.text ?? y.title}".`;
    }
  }
  linkGraph(items, pairs);

  const verified = demoteUnverified(items, request);
  const questions = buildQuestions(verified);
  const stats = computeStats(verified);

  const trimmed = request.trim();
  const message =
    trimmed === ""
      ? "Paste a project request first."
      : !hasDeliverable
        ? "This does not look like a project request yet - paste the client's message."
        : undefined;

  return { request, items: verified, questions, stats, message };
}
