import { describe, expect, it } from "vitest";
import goldenJson from "../../../fixtures/golden.json";
import { analyze } from "../analyze";
import type { Brief } from "../types";

interface GoldenExpect {
  items?: { id: string; label: string }[];
  vagueTerms?: string[];
  noItems?: string[];
  conflicts?: string[][];
  quoteEquals?: { id: string; text: string }[];
  maxItems?: number;
}

interface GoldenCase {
  id: string;
  request: string;
  expect: GoldenExpect;
}

const cases = (goldenJson as { cases: GoldenCase[] }).cases;

interface CaseScore {
  id: string;
  recall: number;
  precision: number;
  allPrecision: number;
  labelAcc: number;
  quoteRate: number;
  found: number;
  expected: number;
}

function scoreCase(c: GoldenCase, brief: Brief): CaseScore {
  const expected = new Map((c.expect.items ?? []).map((e) => [e.id, e.label]));
  const found = brief.items;
  const foundIds = new Set(found.map((i) => i.id));

  let matched = 0;
  let labelHits = 0;
  for (const [id, label] of expected) {
    if (!foundIds.has(id)) continue;
    matched++;
    const item = found.find((i) => i.id === id)!;
    if (item.label === label) labelHits++;
  }

  const confirmed = found.filter((i) => i.label === "confirmed");
  const verified = confirmed.filter((i) => {
    if (!i.quote) return false;
    return c.request.slice(i.quote.start, i.quote.end) === i.quote.text;
  });

  // Precision counts asserted claims (confirmed/unclear). Missing-decision
  // prompts are the brief's open-questions checklist, not extraction claims,
  // and the golden expectations only list some of them; counting them as
  // false positives would measure annotation coverage, not engine noise.
  const asserted = found.filter((i) => i.label !== "missing");
  const assertedMatched = asserted.filter((i) => expected.has(i.id)).length;

  return {
    id: c.id,
    recall: expected.size === 0 ? 1 : matched / expected.size,
    precision: asserted.length === 0 ? 1 : assertedMatched / asserted.length,
    allPrecision: found.length === 0 ? 1 : matched / found.length,
    labelAcc: matched === 0 ? 1 : labelHits / matched,
    quoteRate: confirmed.length === 0 ? 1 : verified.length / confirmed.length,
    found: found.length,
    expected: expected.size,
  };
}

describe("golden set (fixtures/golden.json)", () => {
  const scores: CaseScore[] = [];

  for (const c of cases) {
    it(`${c.id}: invariants hold and scores are reported`, () => {
      const brief = analyze(c.request);
      const e = c.expect;

      // --- Hard invariants (never regress) ---
      for (const id of e.noItems ?? []) {
        expect(brief.items.find((i) => i.id === id), `unexpected item ${id}`).toBeUndefined();
      }
      for (const t of e.vagueTerms ?? []) {
        const union = new Set(brief.items.flatMap((i) => i.vagueTerms.map((v) => v.toLowerCase())));
        expect(union.has(t.toLowerCase()), `vague term ${t} not flagged`).toBe(true);
      }
      for (const [a, b] of e.conflicts ?? []) {
        expect(brief.items.find((i) => i.id === a)?.conflictsWith).toContain(b);
        expect(brief.items.find((i) => i.id === b)?.conflictsWith).toContain(a);
      }
      for (const q of e.quoteEquals ?? []) {
        const item = brief.items.find((i) => i.id === q.id);
        expect(item?.quote, `quote of ${q.id}`).toBeTruthy();
        expect(item!.quote!.text).toBe(q.text);
        expect(c.request.slice(item!.quote!.start, item!.quote!.end)).toBe(q.text);
      }
      if (e.maxItems !== undefined) {
        expect(brief.items.length).toBeLessThanOrEqual(e.maxItems);
      }
      // Quote rate must be 100%: every confirmed item carries a byte-verified quote.
      for (const i of brief.items) {
        if (i.label !== "confirmed") continue;
        expect(i.quote, `confirmed ${i.id} without quote`).toBeTruthy();
        expect(c.request.slice(i.quote!.start, i.quote!.end)).toBe(i.quote!.text);
      }
      // Contradiction cases must ask a contradiction question quoting both sides.
      if ((e.conflicts ?? []).length > 0) {
        const cq = brief.questions.find((q) => q.source === "contradiction");
        expect(cq, "contradiction question missing").toBeTruthy();
      }

      // --- Reported scores (not asserted; the requests.json suite gates labels) ---
      scores.push(scoreCase(c, brief));
    });
  }

  it("prints the golden-set summary table", () => {
    const pct = (n: number) => `${Math.round(n * 100)}%`;
    const rows = scores.map((s) =>
      `  ${s.id.padEnd(4)} recall=${pct(s.recall).padEnd(5)} precision=${pct(s.precision).padEnd(5)} labels=${pct(s.labelAcc).padEnd(5)} quotes=${pct(s.quoteRate).padEnd(5)} found=${String(s.found).padEnd(3)} expected=${s.expected}`,
    );
    const avg = (k: keyof CaseScore) =>
      scores.reduce((a, s) => a + (s[k] as number), 0) / scores.length;
    const total = [
      `GOLDEN SET SUMMARY (${scores.length} cases)`,
      ...rows,
      `  TOTAL recall=${pct(avg("recall"))} precision=${pct(avg("precision"))} labels=${pct(avg("labelAcc"))} quotes=${pct(avg("quoteRate"))}`,
      `  precision = asserted items (confirmed/unclear) matched / asserted found; missing-decision prompts are checklist scaffold (all-item precision incl. missing: ${pct(avg("allPrecision"))})`,
    ].join("\n");
    // eslint-disable-next-line no-console
    console.log(`\n${total}\n`);
    expect(scores.length).toBe(cases.length);
    // The one hard number: every confirmed label across the whole set is quote-verified.
    expect(avg("quoteRate")).toBe(1);
  });
});
