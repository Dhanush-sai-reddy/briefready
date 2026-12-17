import { describe, expect, it } from "vitest";
import { analyze } from "../analyze";
import { demoteUnverified } from "../verify";
import { normalize } from "../normalize";
import type { BriefItem } from "../types";

describe("edge cases (EDGE_CASES.md r11, r13-r19)", () => {
  it("r11 gibberish takes the graceful path", () => {
    const b = analyze("asdf qwer zxcv hjkl");
    expect(b.items).toHaveLength(0);
    expect(b.questions).toHaveLength(0);
    expect(b.message).toContain("does not look like a project request");
  });

  it("r13 empty request", () => {
    const b = analyze("");
    expect(b.message).toBe("Paste a project request first.");
    expect(b.items).toHaveLength(0);
    expect(b.questions).toHaveLength(0);
  });

  it("r14 whitespace only is the same as empty (except the echoed request)", () => {
    const b = analyze("   \n\n  ");
    expect(b.items).toHaveLength(0);
    expect(b.questions).toHaveLength(0);
    expect(b.message).toBe(analyze("").message);
  });

  it("r15 CRLF and tabs: offsets still index the original string", () => {
    const req = "Build a website.\r\n\r\n  3 pages\twith login.";
    const b = analyze(req);
    expect(b.items.some((i) => i.id === "feature.pages")).toBe(true);
    for (const i of b.items) {
      if (!i.quote) continue;
      expect(req.slice(i.quote.start, i.quote.end)).toBe(i.quote.text);
    }
  });

  it("r16 a tampered quote is demoted, never shown as confirmed", () => {
    const req = "Landing page with 3 sections.";
    const b = analyze(req);
    const item = b.items.find((i) => i.label === "confirmed" && i.quote);
    expect(item).toBeTruthy();
    const tampered: BriefItem = {
      ...item!,
      quote: { ...item!.quote!, text: `X${item!.quote!.text.slice(1)}` },
    };
    const out = demoteUnverified([tampered], req, normalize(req))[0];
    expect(out.label).toBe("unclear");
    expect(out.reason).toBe("quote-not-verified");
  });

  it("r17 markup stays inert text", () => {
    const b = analyze("<script>alert(1)</script> Build a website with 3 pages");
    expect(b.items.some((i) => i.id.includes("script"))).toBe(false);
    expect(b.items.some((i) => i.id === "feature.pages")).toBe(true);
  });

  it("r19 supported budget formats", () => {
    for (const s of ["budget is 2k", "max $5k"]) {
      expect(analyze(s).items.some((i) => i.id === "constraint.budget"), s).toBe(true);
    }
  });

  it("S1 smart quotes and dashes fold with an offset map back to the original", () => {
    const input = "“Build” a website – quickly";
    const n = normalize(input);
    expect(n.text).toBe('"Build" a website - quickly');
    expect(n.toOriginal(0, n.text.length).text).toBe(input);
    expect(n.toOriginal(0, 7).text).toBe("“Build”");
    expect(normalize("ab\u200Bc").text).toBe("abc");
    // analysis still runs and every quote verifies against the raw input
    const b = analyze(input);
    for (const i of b.items) if (i.quote) expect(input.slice(i.quote.start, i.quote.end)).toBe(i.quote.text);
  });

  it("S1 a quote that occurs more than once is demoted with all spans kept", () => {
    const req = "Landing page with 3 sections. Another 3 sections.";
    const b = analyze(req);
    const sections = b.items.find((i) => i.id === "feature.sections");
    expect(sections?.label).toBe("unclear");
    expect(sections?.reason).toContain("appears more than once");
    expect(sections?.quoteSpans?.length).toBe(2);
    expect(b.stats.multipleMatchDemotions).toBeGreaterThanOrEqual(1);
  });
});
