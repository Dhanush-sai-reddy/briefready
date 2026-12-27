import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { analyze } from "../../engine/analyze";
import { BriefTree } from "../components/BriefTree";
import {
  collectTreeEdges,
  connectorPath,
  nextNodeIndex,
  orderedTreeIds,
  type Box,
} from "../treeLayout";

const bytes = (s: string) => s.length;

describe("requirement tree edges", () => {
  it("collects one undirected conflict edge per pair (polarity and value conflicts)", () => {
    const polarity = analyze("We need a blog. Actually no blog for now.");
    const pEdges = collectTreeEdges(polarity.items).filter((e) => e.kind === "conflict");
    expect(pEdges).toHaveLength(1);
    expect(pEdges[0].from).toBe("feature.blog");
    expect(pEdges[0].to).toBe("feature.blog-exclusion");

    const dates = analyze("We need a website. Deadline 15 March 2026. Deadline 20 March 2026.");
    const dEdges = collectTreeEdges(dates.items).filter((e) => e.kind === "conflict");
    expect(dEdges).toEqual([
      { from: "date.deadline", to: "date.deadline-alt", kind: "conflict" },
    ]);
  });

  it("collects depends-on edges only when both endpoints are rendered items", () => {
    const brief = analyze("We need a website with a contact form.");
    const ids = new Set(brief.items.map((i) => i.id));
    const edges = collectTreeEdges(brief.items);
    expect(edges.some((e) => e.kind === "depends")).toBe(true);
    for (const e of edges) {
      expect(ids.has(e.from), e.from).toBe(true);
      expect(ids.has(e.to), e.to).toBe(true);
    }
    expect(edges).toContainEqual({
      from: "deliverable.website",
      to: "decision.pages",
      kind: "depends",
    });
  });

  it("orders node ids for keyboard traversal matching the rendered tree", () => {
    const brief = analyze("We need a website with 5 pages, deadline 15 March 2026, we provide copy.");
    const ids = orderedTreeIds(brief.items);
    expect(new Set(ids).size).toBe(brief.items.length);
    expect(ids[0]).toBe("deliverable.website");
    // features/constraints nested under a single deliverable come before dates
    const featureIdx = ids.findIndex((id) => id.startsWith("feature."));
    const dateIdx = ids.findIndex((id) => id.startsWith("date."));
    expect(featureIdx).toBeGreaterThan(0);
    expect(featureIdx).toBeLessThan(dateIdx);
  });
});

describe("connector geometry", () => {
  const boxes = new Map<string, Box>([
    ["a", { x: 16, y: 0, w: 300, h: 60 }],
    ["b", { x: 16, y: 200, w: 300, h: 60 }],
  ]);

  it("draws a cubic curve on the right for conflicts, bounded by container width", () => {
    const d = connectorPath(
      { from: "a", to: "b", kind: "conflict" },
      boxes,
      360,
      320,
    );
    expect(d).toBeTruthy();
    expect(d!).toMatch(/^M 316 30 C /);
    expect(d!).toContain(" 316 230");
    for (const m of d!.matchAll(/-?\d+(?:\.\d+)?/g)) {
      const n = Number(m[0]);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThanOrEqual(360);
    }
    const nums = [...d!.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
    // control x is pushed toward the right edge, not straight through cards
    expect(nums[2]).toBeGreaterThan(316);
    expect(nums[2]).toBeLessThanOrEqual(358);
  });

  it("draws dependency curves on the left, bounded at zero", () => {
    const d = connectorPath({ from: "a", to: "b", kind: "depends" }, boxes, 360, 320);
    expect(d).toBeTruthy();
    expect(d!).toMatch(/^M 16 30 C /);
    const nums = [...d!.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
    expect(nums[2]).toBeGreaterThanOrEqual(1);
    expect(nums[2]).toBeLessThan(16);
  });

  it("returns null when an endpoint box is missing", () => {
    expect(connectorPath({ from: "a", to: "gone", kind: "conflict" }, boxes, 360, 320)).toBeNull();
  });
});

describe("keyboard navigation mapping", () => {
  it("maps arrows, home and end within bounds", () => {
    expect(nextNodeIndex("ArrowDown", 0, 4)).toBe(1);
    expect(nextNodeIndex("ArrowRight", 1, 4)).toBe(2);
    expect(nextNodeIndex("ArrowUp", 2, 4)).toBe(1);
    expect(nextNodeIndex("ArrowLeft", 1, 4)).toBe(0);
    expect(nextNodeIndex("ArrowUp", 0, 4)).toBe(0);
    expect(nextNodeIndex("ArrowDown", 3, 4)).toBe(3);
    expect(nextNodeIndex("Home", 2, 4)).toBe(0);
    expect(nextNodeIndex("End", 1, 4)).toBe(3);
    expect(nextNodeIndex("Enter", 1, 4)).toBeNull();
    expect(nextNodeIndex("a", 1, 4)).toBeNull();
  });
});

describe("BriefTree rendered structure", () => {
  const brief = analyze("We need a blog. Actually no blog for now. We provide copy.");
  const html = renderToStaticMarkup(
    createElement(BriefTree, {
      items: brief.items,
      onAccept: () => {},
      highlighted: new Set<string>(),
      onSelect: () => {},
      onChallenge: () => {},
    }),
  );

  it("includes an SVG connector overlay, legend and roving tabindex nodes", () => {
    expect(bytes(html)).toBeGreaterThan(0);
    expect(html).toContain('data-tree-root="true"');
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(html).toMatch(/<svg[^>]*pointer-events-none/);
    expect(html).toContain("Arrows move");
    expect(html).toContain("Enter pins");
    // exactly one node starts in the tab order; all nodes are focusable targets
    expect((html.match(/data-node-id="[^"]+"[^>]*tabindex="0"/g) ?? []).length).toBe(1);
    const nodes = html.match(/data-node-id="[^"]+"/g) ?? [];
    expect(nodes.length).toBe(brief.items.length);
    expect((html.match(/tabindex="-1"/g) ?? []).length).toBe(nodes.length - 1);
    // existing per-node buttons stay in the DOM and keyboard order
    expect(html).toContain("Challenge this label");
    expect(html).toContain("Accept as confirmed");
  });
});
