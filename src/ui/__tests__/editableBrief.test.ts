import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { analyze } from "../../engine/analyze";
import { EditableBrief } from "../components/EditableBrief";

const BAKERY =
  "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe. Also we already have a logo.";

describe("decision ledger UI", () => {
  it("shows human item titles instead of raw item ids", () => {
    const b = analyze(BAKERY);
    const item = b.items.find((i) => i.id === "feature.ordering");
    expect(item).toBeTruthy();
    const html = renderToStaticMarkup(
      createElement(EditableBrief, {
        items: b.items,
        edits: {},
        accepted: [item!.id],
        onEdit: () => {},
      }),
    );
    expect(html).toContain(item!.title);
    expect(html).not.toContain(`>${item!.id}<`);
  });

  it("falls back to the stored id when an accepted item is no longer present", () => {
    const b = analyze("We need a website with 3 pages.");
    const html = renderToStaticMarkup(
      createElement(EditableBrief, {
        items: b.items,
        edits: {},
        accepted: ["legacy.item"],
        onEdit: () => {},
      }),
    );
    expect(html).toContain("legacy.item");
  });
});
