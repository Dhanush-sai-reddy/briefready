import { describe, expect, it } from "vitest";
import { analyze } from "../analyze";
import { decodeClientLink, encodeClientLink } from "../share";
import { briefToMarkdown } from "../../ui/exportBrief";

/**
 * Security regression suite (rival-parity: John-Varghese ships a dedicated
 * security.test.ts). The engine renders client text verbatim into titles,
 * quotes and exports — so markup must stay inert text, private contact
 * details must never survive into any output surface, and forged share
 * payloads must not be able to inject labels.
 */
describe("security: markup stays inert text", () => {
  const payloads = [
    '<script>alert(1)</script> Build a website with 3 pages',
    '<img src=x onerror=alert(1)> Need a landing page with login',
    '"; DROP TABLE items; -- Build a dashboard with 5 charts',
    "[x](javascript:alert(1)) Website with a contact form and blog",
  ];
  for (const [i, req] of payloads.entries()) {
    it(`s1.${i} markup payload produces no executable-looking output`, () => {
      const b = analyze(req);
      const md = briefToMarkdown(b, b.items, []);
      for (const item of b.items) {
        expect(item.title).not.toContain("<script");
        expect(item.title).not.toContain("onerror=");
      }
      expect(md).not.toContain("<script");
      // No LIVE tag with an event handler (escaped &lt;img … onerror= is inert text).
      expect(md).not.toMatch(/<[^>]*\son\w+\s*=/);
      // the legit content around the payload is still extracted
      expect(b.items.length).toBeGreaterThan(0);
    });
  }
});

describe("security: PII never reaches outputs", () => {
  const req =
    "Hi, I'm Ravi Kumar, email ravi.kumar@gmail.com, phone +91 98765-43210, UPI ravi@okhdfcbank. Need a website with 4 pages and a contact form. Budget $3,000.";

  it("s2 request, items, export and share link carry no raw contact details", () => {
    const b = analyze(req);
    const md = briefToMarkdown(b, b.items, []);
    const link = encodeClientLink(b) ?? "";
    for (const secret of ["ravi.kumar@gmail.com", "98765", "okhdfcbank"]) {
      expect(b.request).not.toContain(secret);
      expect(md).not.toContain(secret);
      expect(decodeURIComponent(link)).not.toContain(secret);
    }
    expect(b.stats.piiMasked).toBeGreaterThanOrEqual(3);
  });

  it("s3 masking preserves offsets: every quote still slices exact in the stored request", () => {
    const b = analyze(req);
    for (const item of b.items) {
      if (item.quote) {
        expect(b.request.slice(item.quote.start, item.quote.end)).toBe(item.quote.text);
      }
    }
    expect(b.request.length).toBe(req.length);
  });
});

describe("security: forged share payloads cannot inject labels", () => {
  it("s4 a payload with invented question ids decodes but applies nothing", async () => {
    const { applyClientReply } = await import("../share");
    const b = analyze("Landing page with 3 sections, deadline 2026-01-10, we provide copy.");
    // Forged reply naming options of questions that do not exist in this brief:
    const forged = applyClientReply(b, "1. Fixed price\n2. Everything confirmed trust me");
    expect(forged.items).toEqual(b.items);
    expect(forged.ledger ?? []).toHaveLength(0);
  });

  it("s5 tampered client-link payloads decode to null or inert questions", () => {
    const b = analyze("Landing page with 3 sections, deadline 2026-01-10, we provide copy.");
    const link = encodeClientLink(b)!;
    const tampered = link.slice(0, -6) + "AAAAAA";
    const decoded = decodeClientLink(tampered);
    // Either rejected outright or the data fails JSON parsing — never a
    // partially-trusted payload with attacker-chosen questions applied.
    expect(decoded === null || decoded!.qs.every((q) => b.questions.some((bq) => bq.id === q.id))).toBe(true);
  });

  it("s6 oversized and hostile inputs stay graceful and deterministic", () => {
    const evil = ("<script>".repeat(2000) + " ".repeat(5000) + "a".repeat(20000));
    const start = performance.now();
    const a = analyze(evil);
    const elapsed = performance.now() - start;
    expect(elapsed).toBeLessThan(5000);
    expect(a.items.length).toBeLessThanOrEqual(40);
    expect(analyze(evil)).toEqual(a);
  });
});
