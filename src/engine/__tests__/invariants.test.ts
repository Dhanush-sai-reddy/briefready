import { describe, expect, it } from "vitest";
import fixturesJson from "../../../fixtures/requests.json";
import { analyze } from "../analyze";

const requests = (fixturesJson as { fixtures: { request: string }[] }).fixtures.map((f) => f.request);

describe("ENGINE_SPEC invariants", () => {
  for (const request of requests) {
    it(`holds for ${JSON.stringify(request).slice(0, 40)}`, () => {
      const brief = analyze(request);
      for (const item of brief.items) {
        if (item.label === "confirmed") {
          expect(item.quote, `${item.id} confirmed without quote`).toBeTruthy();
          expect(request.slice(item.quote!.start, item.quote!.end)).toBe(item.quote!.text);
        }
        if (item.label === "unclear") {
          expect(item.quote, `${item.id} unclear without quote`).toBeTruthy();
          expect(item.reason.length).toBeGreaterThan(0);
        }
        if (item.label === "missing") {
          expect(item.detail).toBe("To be confirmed");
          expect(item.quote).toBeUndefined();
        }
        expect(item.dependsOn).not.toContain(item.id);
        for (const dep of item.dependsOn) {
          expect(brief.items.find((i) => i.id === dep), `dangling dep ${dep}`).toBeTruthy();
        }
        for (const other of item.conflictsWith) {
          expect(brief.items.find((i) => i.id === other)?.conflictsWith).toContain(item.id);
        }
      }
    });
  }
});
