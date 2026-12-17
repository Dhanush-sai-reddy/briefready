import { describe, expect, it } from "vitest";
import fixturesJson from "../../../fixtures/requests.json";
import { analyze } from "../analyze";
import type { Brief } from "../types";

interface FixtureExpect {
  vagueTerms?: string[];
  items?: { id: string; label: string }[];
  noItems?: string[];
  conflicts?: string[][];
  questions?: { source: string; unblocksAtLeast: number }[];
  quotesRequired?: string[];
  graceful?: boolean;
  message?: string;
  maxItems?: number;
  identicalTo?: string;
  runs?: number;
}

interface Fixture {
  id: string;
  request: string;
  expect: FixtureExpect;
}

const fixtures = (fixturesJson as { fixtures: Fixture[] }).fixtures;
const byId = new Map(fixtures.map((f) => [f.id, f]));

function vagueUnion(brief: Brief): string[] {
  const s = new Set<string>();
  for (const i of brief.items) for (const t of i.vagueTerms) s.add(t.toLowerCase());
  return [...s];
}

describe("fixtures/requests.json", () => {
  for (const f of fixtures) {
    it(f.id, () => {
      const brief = analyze(f.request);
      const e = f.expect;

      if (e.message !== undefined) expect(brief.message).toBe(e.message);
      if (e.maxItems !== undefined) expect(brief.items.length).toBeLessThanOrEqual(e.maxItems);
      if (e.graceful) expect(brief.items.length).toBeLessThanOrEqual(e.maxItems ?? 3);

      for (const t of e.vagueTerms ?? []) expect(vagueUnion(brief)).toContain(t.toLowerCase());

      for (const expected of e.items ?? []) {
        const found = brief.items.find((i) => i.id === expected.id);
        expect(found, `missing item ${expected.id}`).toBeTruthy();
        expect(found?.label, `label of ${expected.id}`).toBe(expected.label);
      }

      for (const id of e.noItems ?? []) {
        expect(brief.items.find((i) => i.id === id), `unexpected item ${id}`).toBeUndefined();
      }

      for (const [a, b] of e.conflicts ?? []) {
        expect(brief.items.find((i) => i.id === a)?.conflictsWith).toContain(b);
        expect(brief.items.find((i) => i.id === b)?.conflictsWith).toContain(a);
      }

      for (const id of e.quotesRequired ?? []) {
        const item = brief.items.find((i) => i.id === id);
        expect(item?.quote, `quote of ${id}`).toBeTruthy();
        expect(f.request.slice(item!.quote!.start, item!.quote!.end)).toBe(item!.quote!.text);
      }

      for (const q of e.questions ?? []) {
        const found = brief.questions.filter(
          (x) => x.source === q.source && x.unblocks.length >= q.unblocksAtLeast,
        );
        expect(found.length, `question ${q.source} unblocking >= ${q.unblocksAtLeast}`).toBeGreaterThan(0);
      }

      if (e.identicalTo) {
        expect(byId.get(e.identicalTo)?.request).toBe(f.request);
        const runs = e.runs ?? 2;
        const results = Array.from({ length: runs }, () => analyze(f.request));
        for (const r of results.slice(1)) expect(r).toEqual(results[0]);
      }
    });
  }
});
