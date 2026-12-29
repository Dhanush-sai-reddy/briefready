import { describe, expect, it } from "vitest";
import { analyze } from "../analyze";
import { maskPII } from "../pii";

/**
 * Real-world privacy gap: the original masker covered Indian phone formats
 * only. International clients write numbers with + or 00 country prefixes,
 * and US numbers are often written (415) 555-2671 without a country code.
 * Every mask keeps the exact length so quote offsets stay byte-verified.
 */
describe("PII masking: international phone formats", () => {
  const cases: [string, string][] = [
    ["+1 (415) 555-2671", "US number with +1 and parentheses"],
    ["+44 20 7946 0958", "UK number with +44"],
    ["+44 (0)20 7946 0958", "UK number with trunk 0 in parentheses"],
    ["+49 30 1234567", "German number"],
    ["0044 20 7946 0958", "international 00 prefix"],
    ["(415) 555-2671", "US local format with parentheses"],
    ["415-555-2671", "US local format with dashes"],
  ];

  for (const [phone, label] of cases) {
    it(`masks ${label} with same length`, () => {
      const input = `Call ${phone} about the website.`;
      const out = maskPII(input);
      expect(out.count).toBe(1);
      expect(out.kinds).toEqual(["phone"]);
      expect(out.text.length).toBe(input.length);
      expect(out.text).not.toContain(phone);
      expect(out.text).not.toMatch(/\d/);
    });
  }

  it("does not mask dates, amounts, versions or decimals", () => {
    for (const clean of [
      "Budget $2,000. Deadline 2026-01-10.",
      "Version +1.2.3.456 and +1.5 lakh.",
      "Call me at 10:30 about the website.",
    ]) {
      const out = maskPII(clean);
      expect(out.count, clean).toBe(0);
      expect(out.text, clean).toBe(clean);
    }
  });

  it("masks email, international phone and UPI without double counting", () => {
    const input =
      "Reach me at ana@example.co.uk or +44 20 7946 0958, UPI ravi@okicici. Budget $2,000, deadline 2026-01-10.";
    const out = maskPII(input);
    expect(out.count).toBe(3);
    expect(out.text.length).toBe(input.length);
    for (const secret of ["ana@example", "7946", "okicici"]) {
      expect(out.text).not.toContain(secret);
    }
    expect(out.text).toContain("2026-01-10");
    expect(out.text).toContain("$2,000");
  });

  it("Indian formats still mask once with the same span", () => {
    const input = "Phone +91 98765 43210 or 9876543210.";
    const out = maskPII(input);
    expect(out.count).toBe(2);
    expect(out.text).toHaveLength(input.length);
    expect(out.text).not.toMatch(/\d/);
  });

  it("analyze keeps byte-exact offsets and extracts items when international PII is masked", () => {
    const req =
      "Call +1 (415) 555-2671 or email ana@example.co.uk. We need a website with 3 pages. Budget $2,000.";
    const b = analyze(req);
    expect(b.request.length).toBe(req.length);
    expect(b.request).not.toContain("415");
    expect(b.request).not.toContain("ana@example");
    expect(b.stats.piiMasked).toBeGreaterThanOrEqual(2);
    for (const item of b.items) {
      if (item.quote) {
        expect(b.request.slice(item.quote.start, item.quote.end)).toBe(item.quote.text);
      }
    }
    expect(b.items.some((i) => i.id === "feature.pages")).toBe(true);
  });
});
