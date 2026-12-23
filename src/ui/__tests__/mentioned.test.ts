import { describe, expect, it } from "vitest";
import { analyze } from "../../engine/analyze";
import { mentionedSlots } from "../mentioned";

const BAKERY =
  "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe. Also we already have a logo.";

function slot(id: string, items: ReturnType<typeof analyze>["items"], accepted: string[] = []) {
  return mentionedSlots(items, accepted).find((s) => s.id === id);
}

describe("mentioned checklist", () => {
  it("bakery: budget/deadline/content/payment mentioned, pages + acceptance not", () => {
    const b = analyze(BAKERY);
    expect(slot("budget", b.items)?.status).toBe("mentioned");
    expect(slot("budget", b.items)?.evidence).toContain("$2,000");
    expect(slot("deadline", b.items)?.status).toBe("vague"); // "before Christmas"
    expect(slot("content", b.items)?.status).toBe("mentioned");
    expect(slot("payment", b.items)?.status).toBe("mentioned");
    expect(slot("pages", b.items)?.status).toBe("not-mentioned");
    expect(slot("acceptance", b.items)?.status).toBe("not-mentioned");
    expect(slot("deliverables", b.items)?.status).toBe("mentioned");
  });

  it("vague budget reads 'Mentioned, vaguely', absent budget reads 'Not mentioned'", () => {
    const vague = analyze("Website with 3 pages. Budget is flexible, decide later.");
    expect(slot("budget", vague.items)?.status).toBe("vague");
    const absent = analyze("Website with 3 pages and a contact form. Deadline 2026-01-10.");
    expect(slot("budget", absent.items)?.status).toBe("not-mentioned");
  });

  it("user-accepted assumptions read 'Assumed by you', overriding confirmed", () => {
    const b = analyze(BAKERY);
    const target = b.items.find((i) => i.id === "decision.acceptance");
    expect(target).toBeTruthy();
    expect(slot("acceptance", b.items, [target!.id])?.status).toBe("assumed");
  });

  it("empty/gibberish briefs report everything not mentioned (no crash)", () => {
    const b = analyze("asdf qwer zxcv");
    const slots = mentionedSlots(b.items, []);
    expect(slots.length).toBeGreaterThanOrEqual(6);
    expect(slots.every((s) => s.status === "not-mentioned")).toBe(true);
  });
});
