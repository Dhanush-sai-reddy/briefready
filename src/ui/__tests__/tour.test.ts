import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Tour } from "../components/Tour";
import { TOUR_STEPS, isTourRequested } from "../tour";

describe("guided tour helpers", () => {
  it("only auto-starts for ?tour=1", () => {
    expect(isTourRequested("?tour=1")).toBe(true);
    expect(isTourRequested("?foo=1&tour=1")).toBe(true);
    expect(isTourRequested("?tour=0")).toBe(false);
    expect(isTourRequested("")).toBe(false);
  });

  it("has a short tour pointing at real UI anchors and covering the three R3 improvements", () => {
    expect(TOUR_STEPS.length).toBeGreaterThanOrEqual(5);
    expect(TOUR_STEPS.length).toBeLessThanOrEqual(7);
    expect(new Set(TOUR_STEPS.map((s) => s.id)).size).toBe(TOUR_STEPS.length);
    for (const s of TOUR_STEPS) {
      expect(s.selector.startsWith("[data-tour=")).toBe(true);
      expect(s.title.length).toBeGreaterThan(0);
      expect(s.body.length).toBeGreaterThan(0);
    }
    const all = TOUR_STEPS.map((s) => `${s.title} ${s.body}`).join(" ").toLowerCase();
    expect(all).toMatch(/connector|edge|tree/);
    expect(all).toMatch(/decision|ledger|spec lock/);
    expect(all).toMatch(/value conflict|re-rank|rank/);
  });
});

describe("Tour overlay", () => {
  it("renders a dialog-style card with step count, next and skip/Esc affordances", () => {
    const html = renderToStaticMarkup(
      createElement(Tour, {
        onClose: () => {},
        onTab: () => {},
        layoutKey: "0:tree",
      }),
    );
    expect(html).toContain('data-tour-overlay="true"');
    expect(html).toContain("Step 1 of");
    expect(html).toContain(TOUR_STEPS[0].title);
    expect(html).toContain("Next");
    expect(html).toContain("Skip tour");
    expect(html).toContain("Esc");
  });
});
