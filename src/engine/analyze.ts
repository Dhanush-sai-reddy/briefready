import { LEXICON } from "./lexicon";
import { normalize } from "./normalize";
import { clauseAround, isSchedulingTalk } from "./segment";
import { extract, ignoredTermAt } from "./extract";
import { findVagueTerms } from "./vague";
import { findConflicts } from "./contradictions";
import { linkGraph } from "./graph";
import { buildQuestions } from "./questions";
import { blankChatPrefixes } from "./chatlog";
import { computeStats } from "./coverage";
import { findUnmatchedClauses } from "./unmatched";
import { maskPII } from "./pii";
import { demoteUnverified } from "./verify";
import type { Brief, BriefItem } from "./types";

const HEDGE_ID = "vague.hedge";

function vagueDefOf(term: string) {
  return LEXICON.vagueTerms.find((v) => v.terms.some((t) => t.toLowerCase() === term.toLowerCase()));
}

/** Map a matched feature value back to its lexicon term, so ignored contexts still apply. */
function featureTermId(value: string): string | null {
  const v = value.toLowerCase();
  if (v.includes("blog")) return "feature.blog";
  if (v.includes("form")) return "deliverable.form";
  if (v.includes("order")) return "feature.ordering";
  if (v.includes("booking")) return "feature.booking";
  if (v.includes("chart")) return "feature.charts";
  if (v.includes("role")) return "feature.roles";
  return null;
}

/** Compensation wording in a clause ("Salary: INR 9,00,000") is not a project budget. */
function compensationClause(text: string, start: number, end: number): boolean {
  return /\b(?:salary|ctc|p\.?\s*a\.?|per\s+annum|lpa|stipend|compensation|salary\s+package|take[- ]home)\b/i.test(
    clauseAround(text, start, end).text,
  );
}

function firstMatch(text: string, patterns: string[]): { start: number; end: number; text: string } | null {
  for (const p of patterns) {
    const m = new RegExp(p, "i").exec(text);
    if (m) return { start: m.index, end: m.index + m[0].length, text: m[0] };
  }
  return null;
}

/** Widen a value span to at most 4 words inside its clause: "Payment via Stripe". */
function tightPhrase(
  text: string,
  clause: { start: number; end: number },
  span: { start: number; end: number },
): { start: number; end: number } {
  const clauseText = text.slice(clause.start, clause.end);
  const words: { start: number; end: number }[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(clauseText)) !== null) {
    words.push({ start: clause.start + m.index, end: clause.start + m.index + m[0].length });
  }
  const idx = words.findIndex((w) => w.start <= span.start && w.end >= span.end);
  if (idx === -1) return span;
  const from = Math.max(0, idx - 2);
  const to = Math.min(words.length, from + 4);
  return { start: words[from].start, end: words[to - 1].end };
}

/** Pure, deterministic: same request in, same Brief out. No DOM, no network. */
export function analyze(request: string): Brief {
  // Chat chrome first (same-length blanking), then privacy: emails/phones/
  // UPI handles never enter the pipeline, the stored request, or any export.
  const privacy = maskPII(blankChatPrefixes(request));
  const sourceText = privacy.text;
  const normalized = normalize(sourceText);
  const { text, toOriginal } = normalized;
  const { candidates } = extract(text);
  const vagueHits = findVagueTerms(text);
  // Only non-negated, non-preexisting deliverable/feature candidates count
  const hasDeliverable = candidates.some(
    (c) =>
      (c.kind === "deliverable" || c.kind === "feature") &&
      !c.negative &&
      !c.id.endsWith("-exclusion"),
  );
  const hasVague = vagueHits.length > 0;
  const commerce = /\b(shop|store|payment|pay|sell|sale|cart|checkout|booking|donation|e-?commerce|stripe|razorpay|paypal|upi)\b/i.test(text);
  const items: BriefItem[] = [];

  for (const c of candidates) {
    // Skip negative/preexisting deliverables/features ONLY when no real deliverable exists
    // (they don't count as a project request on their own)
    if (!hasDeliverable && (c.kind === "deliverable" || c.kind === "feature") && (c.negative || c.id.endsWith("-exclusion"))) {
      continue;
    }
    // Suppress decision items when there's no real deliverable AND no vague term pointing at them
    // But KEEP explicit constraints/dates/responsibilities ("budget is 2k", "deadline 15 March", "we provide copy")
    if (!hasDeliverable && c.kind === "decision") {
      continue;
    }
    const clause = clauseAround(text, c.span.start, c.span.end);
    const vague = vagueHits
      .filter((v) => v.span.start >= clause.start && v.span.end <= clause.end)
      .map((v) => v.term);
    const quote = toOriginal(c.span.start, c.span.end);
    const base = {
      id: c.id,
      kind: c.kind,
      title: c.title,
      quote,
      vagueTerms: [...new Set(vague)],
      dependsOn: [] as string[],
      conflictsWith: [] as string[],
      negative: c.negative,
    };

    if (c.kind === "deliverable") {
      const hasConcrete = candidates.some((o) => {
        if (o === c) return false;
        if (o.kind === "date" || o.kind === "responsibility" || o.kind === "feature") return true;
        if (o.kind !== "constraint") return false;
        // A vague-only constraint ("budget flexible") does not make the
        // deliverable concrete; a stated amount does.
        if (/\b(?:flexible|negotiable|tbd|to\s+be\s+decided|decide\s+later|unsure|unknown|baad\s+me)\b/i.test(o.evidence)) {
          return false;
        }
        return /\d|\b(?:thousand|lakh|hazaar|hazar|हजार)\b/i.test(o.evidence);
      });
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
      const label =
        c.negative || c.approx || hedged || c.superseded ? "unclear" : "confirmed";
      items.push({
        ...base,
        label,
        detail:
          label === "confirmed"
            ? c.title
            : c.superseded
              ? `${c.title} - superseded by a later correction`
              : `${c.title} - details to be confirmed`,
        reason: c.negative
          ? "The request says it is not wanted."
          : c.superseded
            ? "Superseded by a later correction in the request."
            : c.approx
                ? "Only an approximate amount is stated."
                : hedged
                  ? "The request hedges on it."
                  : "Stated explicitly.",
      });
    } else if (c.kind === "constraint") {
      // Word amounts count ("fifteen thousand", "pandrah hazaar", "१५ हजार"
      // folded to digits): an amount phrase is an amount, digits or words.
      const hasAmount =
        /\d/.test(c.evidence) || /\b(thousand|lakh|hazaar|hazar|हजार)\b/i.test(c.evidence);
      const label = c.superseded || vague.length > 0 || !hasAmount ? "unclear" : "confirmed";
      items.push({
        ...base,
        label,
        detail:
          label === "confirmed"
            ? c.title
            : c.superseded
              ? `${c.title} - superseded by a later correction`
              : `${c.title} - amount to be confirmed`,
        reason:
          c.superseded
            ? "Superseded by a later correction in the request."
            : vague.length > 0 && hasAmount
              ? "Only an approximate amount is given."
              : vague.length > 0
                ? "No amount is given - only a vague word."
                : !hasAmount
                  ? "No amount is given."
                  : "Amount stated.",
      });
    } else if (c.kind === "date") {
      const label = c.superseded ? "unclear" : (c.labelHint ?? "confirmed");
      items.push({
        ...base,
        label,
        detail:
          label === "confirmed"
            ? c.title
            : c.superseded
              ? `${c.title} - superseded by a later correction`
              : `${c.title} - exact date to be confirmed`,
        reason: c.superseded
          ? "Superseded by a later correction in the request."
          : label === "confirmed"
            ? "Stated in the request."
            : "Relative date with no year - the exact date is a decision.",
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
    const vagueCategories = new Set(vagueHits.map((h) => h.def.category));
    for (const cat of LEXICON.decisionCategories) {
      if (covered.has(cat.id)) continue;
      // Without a matched deliverable, only surface decisions that a vague
      // term actually points at ("ASAP" -> deadline). Keeps chit-chat and
      // budget-only messages from rendering a full decision sheet.
      if (!hasDeliverable && !vagueCategories.has(cat.id.replace("decision.", ""))) continue;
      // A matched deliverable already answers "what is this project?".
      if (cat.id === "decision.project-goal" && hasDeliverable) continue;
      // Payment is only a decision when money could change hands.
      if (cat.id === "decision.payment" && !commerce) continue;

      const categoryKey = cat.id.replace("decision.", "");
      const relatedVague = vagueHits
        .filter((h) => h.def.category === categoryKey)
        .filter((h) => !isSchedulingTalk(text, h.span.start, h.span.end))
        .map((h) => h.term);
      let value = firstMatch(text, cat.valuePatterns);
      let mention = value ?? firstMatch(text, cat.patterns);
      if (cat.id === "decision.features") {
        if (value) {
          const tid = featureTermId(value.text);
          if (tid && ignoredTermAt(text, tid, value.start, value.end)) value = null;
        }
        if (!value && mention) {
          const tid = featureTermId(mention.text);
          if (tid && ignoredTermAt(text, tid, mention.start, mention.end)) mention = null;
        }
      } else if (cat.id === "decision.budget") {
        if (value && compensationClause(text, value.start, value.end)) value = null;
        if (mention && compensationClause(text, mention.start, mention.end)) mention = null;
      } else if (cat.id === "decision.acceptance") {
        // "The site must be done in 2 weeks" is deadline wording, not acceptance.
        const deadlineDone = (m: { start: number; end: number; text: string } | null) =>
          Boolean(
            m &&
              /^done$/i.test(m.text.trim()) &&
              /^\s*(?:in|within|by|before|on|till|until|next|this)\b/i.test(
                text.slice(m.end, m.end + 20),
              ),
          );
        if (deadlineDone(value)) value = null;
        if (deadlineDone(mention)) mention = null;
      }
      // A reference/mockup mention is not a concrete value ("reference sites
      // dekho, usi jaisa banao" states no style): only a non-reference value
      // match confirms. Flagged by the NIM tester, 22 Dec (case 3). Exception:
      // mockups the client provides ("We provide ... design mockups") settle
      // the style, so they confirm the decision.
      const providedMockup = (m: { start: number; end: number; text: string }) => {
        if (!/mockups?$/i.test(m.text.trim())) return false;
        const before = text.slice(Math.max(0, m.start - 120), m.start);
        return /\b(?:we|i|client)\b[^.!?;\n]*\b(?:provide|provides|providing|send|sending|share|sharing|supply|give|giving|attach(?:ed|ing)?|have)\b[^.!?;\n]{0,40}$/i.test(
          before,
        );
      };
      const concrete =
        value && (!/^(reference|mockups?)$/i.test(value.text.trim()) || providedMockup(value))
          ? value
          : null;

      if (mention) {
        const clause = clauseAround(text, mention.start, mention.end);
        const span = tightPhrase(text, clause, mention);
        const quote = toOriginal(span.start, span.end);
        const confirmed = Boolean(concrete);
        items.push({
          id: cat.id,
          kind: "decision",
          label: confirmed ? "confirmed" : "unclear",
          title: cat.label,
          detail: confirmed ? `${cat.label}: ${quote.text}` : `${cat.label} - to be confirmed`,
          quote,
          reason: confirmed
            ? "The request states a concrete value for this."
            : /^like\s/i.test(mention.text) || /reference|mockup/i.test(mention.text)
              ? "Reference given, specifics not stated."
              : "Mentioned, but no concrete value is given.",
          vagueTerms: relatedVague,
          dependsOn: [],
          conflictsWith: [],
        });
      } else {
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
  }

  // A vague word whose category is already answered by a specific item
  // (e.g. "ASAP" next to a date) still belongs to that item.
  const CATEGORY_ITEM: Record<string, string> = {
    deadline: "date.deadline",
    budget: "constraint.budget",
    "look-and-feel": "decision.look-and-feel",
    acceptance: "decision.acceptance",
    features: "decision.features",
  };
  for (const h of vagueHits) {
    const target = CATEGORY_ITEM[h.def.category];
    if (!target) continue;
    const item =
      items.find((i) => i.id === target) ?? items.find((i) => i.id === `decision.${h.def.category}`);
    if (item && !item.vagueTerms.includes(h.term)) item.vagueTerms.push(h.term);
  }

  // A vague phrase in its own clause ("We need a website. Unlimited revisions.")
  // must still unblock something: attach it to the items in the same sentence,
  // or to the nearest item when the sentence holds none.
  const sentenceAround = (pos: number): { start: number; end: number } => {
    let s = pos;
    while (s > 0 && !/[.!?;\n]/.test(sourceText[s - 1])) s--;
    let e = pos;
    while (e < sourceText.length && !/[.!?;\n]/.test(sourceText[e])) e++;
    return { start: s, end: e };
  };
  for (const h of vagueHits) {
    const ev = toOriginal(h.span.start, h.span.end);
    const lower = h.term.toLowerCase();
    const attached = items.some((i) => i.vagueTerms.some((t) => t.toLowerCase() === lower));
    if (attached) continue;
    const sentence = sentenceAround(ev.start);
    let targets = items.filter(
      (i) => i.quote && i.quote.start >= sentence.start && i.quote.end <= sentence.end,
    );
    if (targets.length === 0) {
      let nearest: BriefItem | null = null;
      let bestDist = Infinity;
      for (const i of items) {
        if (!i.quote) continue;
        const d = Math.max(
          0,
          ev.start < i.quote.start ? i.quote.start - ev.end : ev.start - i.quote.end,
        );
        if (d < bestDist) {
          bestDist = d;
          nearest = i;
        }
      }
      targets = nearest ? [nearest] : [];
    }
    for (const t of targets) {
      if (!t.vagueTerms.some((x) => x.toLowerCase() === lower)) t.vagueTerms.push(h.term);
    }
  }

  // Contradictions demote both sides. A value conflict (base + `-alt`) names
  // both stated values instead of calling one a contradiction of the other.
  const pairs = findConflicts(items);
  const isValueId = (id: string) => /-alt(?:-\d+)?$/.test(id);
  for (const { a, b } of pairs) {
    const ia = items.find((i) => i.id === a);
    const ib = items.find((i) => i.id === b);
    if (!ia || !ib) continue;
    const valuePair = isValueId(a) || isValueId(b);
    for (const [x, y] of [[ia, ib], [ib, ia]] as const) {
      x.label = "unclear";
      if (valuePair) {
        x.detail = `${x.title} - two values stated, confirm which`;
        x.reason = `Two different values are stated ("${x.quote?.text ?? x.title}" and "${y.quote?.text ?? y.title}") - confirm which.`;
      } else {
        x.detail = `${x.title} - details to be confirmed`;
        x.reason = `Contradicts "${y.quote?.text ?? y.title}".`;
      }
    }
  }
  linkGraph(items, pairs);

  // Every quoted item records where its label rests: on a request span.
  const verified = demoteUnverified(items, sourceText, normalized).map((item) =>
    item.quote ? { ...item, provenance: { source: "request" as const, evidence: item.quote } } : item,
  );
  const questions = buildQuestions(verified, sourceText);
  const stats = computeStats(verified);
  if (privacy.count > 0) stats.piiMasked = privacy.count;
  const unmatched = findUnmatchedClauses(sourceText, verified);

  const trimmed = sourceText.trim();
  const message =
    trimmed === ""
      ? "Paste a project request first."
      : items.length === 0 && questions.length === 0
        ? "This does not look like a project request yet - paste the client's message."
        : undefined;

  return {
    request: sourceText,
    items: verified,
    questions,
    stats,
    message,
    ...(unmatched.length > 0 ? { unmatched } : {}),
  };
}
