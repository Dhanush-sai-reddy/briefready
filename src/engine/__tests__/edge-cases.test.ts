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

describe("count corrections (21 Dec adversarial probe)", () => {
  it("r20 'Actually' supersedes the earlier count; the stale value stays visible as unclear", () => {
    const req = "We need 5 pages. Actually 3 pages.";
    const b = analyze(req);
    const current = b.items.find((i) => i.id === "feature.pages");
    const stale = b.items.find((i) => i.id === "feature.pages-superseded");
    expect(current?.label).toBe("confirmed");
    expect(current?.title).toBe("3 pages");
    expect(stale?.label).toBe("unclear");
    expect(stale?.reason).toContain("Superseded");
    expect(stale?.detail).toContain("superseded by a later correction");
    // the core invariant still holds: every quote verifies byte-for-byte
    for (const i of b.items) {
      if (i.quote) expect(req.slice(i.quote.start, i.quote.end)).toBe(i.quote.text);
    }
  });

  it("r21 'Instead' and 'No,' also supersede", () => {
    const a = analyze("Landing page with 3 sections. Instead, 4 sections.");
    expect(a.items.find((i) => i.id === "feature.sections")?.label).toBe("confirmed");
    expect(a.items.find((i) => i.id === "feature.sections-superseded")?.label).toBe("unclear");
    const c = analyze("We need 5 pages. No, 6 pages.");
    expect(c.items.find((i) => i.id === "feature.pages")?.title).toBe("6 pages");
    expect(c.items.find((i) => i.id === "feature.pages-superseded")?.label).toBe("unclear");
  });

  it("r22 without a correction cue the duplicate-quote path is unchanged", () => {
    const b = analyze("Landing page with 3 sections. Another 3 sections.");
    expect(b.items.find((i) => i.id === "feature.sections-superseded")).toBeUndefined();
    const sections = b.items.find((i) => i.id === "feature.sections");
    expect(sections?.label).toBe("unclear");
    expect(sections?.reason).toContain("appears more than once");
  });

  it("r23 a cue far from the count does not supersede (conservative gap limit)", () => {
    const b = analyze(
      "We need 5 pages. The client also mentioned the blog and the newsletter and the footer. Actually 3 pages.",
    );
    expect(b.items.find((i) => i.id === "feature.pages-superseded")).toBeUndefined();
  });
});

describe("PII masking (rival-parity, 22 Dec)", () => {
  it("r24 email and phone are hidden before analysis; offsets still verify", () => {
    const req =
      "We need a website with 3 pages. Email me at priya.sharma@gmail.com or call 9876543210. Budget $2,000.";
    const b = analyze(req);
    expect(b.stats.piiMasked).toBe(2);
    expect(b.request).not.toContain("@gmail.com");
    expect(b.request).not.toContain("9876543210");
    expect(b.request.length).toBe(req.length);
    for (const i of b.items) {
      if (i.quote) expect(b.request.slice(i.quote.start, i.quote.end)).toBe(i.quote.text);
    }
    expect(b.items.some((i) => i.id === "feature.pages")).toBe(true);
  });

  it("r25 UPI handle and +91 phone are masked; ordinary numbers are not", () => {
    const b = analyze("Pay to priya@okhdfcbank or +91 98765 43210 for a landing page. Deadline 2026-01-10.");
    expect(b.request).not.toContain("okhdfcbank");
    expect(b.request).toContain("2026-01-10");
    expect((b.stats.piiMasked ?? 0)).toBeGreaterThanOrEqual(1);
  });

  it("r27 self-introduced name and its repeats are masked; lookalikes are not", () => {
    const req =
      "Hi, I am Priya Sharma. Priya Sharma needs a website with 3 pages. I am looking for a fast turnaround.";
    const b = analyze(req);
    expect(b.request).not.toContain("Priya");
    expect(b.request).not.toContain("Sharma");
    expect(b.request).toContain("looking for a fast turnaround");
    expect(b.request.length).toBe(req.length);
    expect(b.stats.piiMasked).toBeGreaterThanOrEqual(2);
  });

  it("r28 'a couple of pages' counts the noun after 'of'", () => {
    const b = analyze("We need a couple of pages, maybe three sections.");
    const pages = b.items.find((i) => i.id === "feature.pages");
    expect(pages).toBeTruthy();
    expect(pages?.label).toBe("unclear"); // approximate count
  });

  it("r29 a corrected date supersedes the earlier one instead of vanishing", () => {
    const req = "Website with 3 pages. Deadline is 15 March. Actually make it 20 March final.";
    const b = analyze(req);
    const current = b.items.find((i) => i.id === "date.deadline");
    const stale = b.items.find((i) => i.id === "date.deadline-superseded");
    expect(current?.label).toBe("confirmed");
    expect(current?.title).toContain("20 March");
    expect(stale?.label).toBe("unclear");
    expect(stale?.reason).toContain("Superseded");
    for (const i of b.items) {
      if (i.quote) expect(b.request.slice(i.quote.start, i.quote.end)).toBe(i.quote.text);
    }
  });

  it("r30 WhatsApp chat chrome is blanked: timestamps are not deadlines", () => {
    const req =
      "[12/12/26, 9:41 PM] Ramesh: Bhai website chahiye\n[12/12/26, 9:43 PM] Ramesh: 5 pages, shop ke liye. Budget 15 hazaar hai";
    const b = analyze(req);
    expect(b.request).not.toContain("9:41 PM");
    expect(b.request).not.toContain("Ramesh:");
    expect(b.items.find((i) => i.id === "date.deadline")).toBeUndefined();
    expect(b.items.some((i) => i.id === "feature.pages")).toBe(true);
    expect(b.request.length).toBe(req.length);
  });

  it("r31 word amounts are amounts (English + Hinglish), vague ones stay unclear honestly", () => {
    const a = analyze("Landing page for our shop. Budget is around ten thousand rupees.");
    const budgetA = a.items.find((i) => i.id === "constraint.budget");
    expect(budgetA).toBeTruthy();
    expect(budgetA?.quote?.text).toContain("ten thousand");

    const b = analyze("Brochure banana hai, 4 page ka. Budget pandrah hazaar socho.");
    const budgetB = b.items.find((i) => i.id === "constraint.budget");
    expect(budgetB?.quote?.text).toContain("pandrah hazaar");
    expect(budgetB?.reason).not.toContain("No amount is given");

    const c = analyze("Website chahiye. Budget flexible hai, baad me decide karenge.");
    expect(c.items.find((i) => i.id === "constraint.budget")?.label).toBe("unclear");
  });

  it("r32 tens are counts; 'around' hedges a count to approximate", () => {
    const b = analyze("We need around thirty images edited for Amazon listing.");
    const images = b.items.find((i) => i.id === "feature.images");
    expect(images).toBeTruthy();
    expect(images?.label).toBe("unclear");
    expect(images?.reason).toContain("approximate");
  });

  it("r33 two different values with no correction cue demote, never confirm either", () => {
    const b = analyze("Needs one simple website. Around 10 pages, illa 6 pages thaan.");
    const pages = b.items.find((i) => i.id === "feature.pages");
    expect(pages?.label).toBe("unclear");
    expect(pages?.reason).toContain("Two different values");
  });

  it("r34 Devanagari digits and nouns enter the same rules (offsets intact)", () => {
    const req = "मुझे एक वेबसाइट चाहिए, ५ पेज, बजट १५ हजार है";
    const b = analyze(req);
    expect(b.items.some((i) => i.id === "deliverable.website")).toBe(true);
    expect(b.items.find((i) => i.id === "feature.pages")?.label).toBe("confirmed");
    expect(b.items.find((i) => i.id === "constraint.budget")?.label).toBe("confirmed");
    for (const i of b.items) {
      if (i.quote) expect(b.request.slice(i.quote.start, i.quote.end)).toBe(i.quote.text);
    }
  });

  it("r35 singular count noun + brochure deliverable (case 10, NIM-flagged)", () => {
    const b = analyze("Ek brochure banana hai. 4 page ka premium design chahiye.");
    expect(b.items.some((i) => i.id === "deliverable.brochure")).toBe(true);
    expect(b.items.find((i) => i.id === "feature.pages")?.title).toBe("4 pages");
  });

  it("r36 reference-only look-and-feel is unclear, not confirmed (NIM case 3)", () => {
    const b = analyze(
      "Needs one website for our interior business. Reference sites irukku, paaru, adhe maadhiri aana irukanum but better aana.",
    );
    const lf = b.items.find((i) => i.id === "decision.look-and-feel");
    expect(lf?.label).not.toBe("confirmed");
  });

  it("r36 chat log: freelancer words still analysed, chrome gone, Hinglish counts", () => {
    const req =
      "[22/12/26, 10:01 AM] Dev: Sure sir, pages?\n[22/12/26, 10:02 AM] Ramesh: 5 pages thaan, shop site. Ajanta Traders owner nan.";
    const b = analyze(req);
    expect(b.items.find((i) => i.id === "feature.pages")?.label).toBe("confirmed");
    expect(b.request).not.toContain("10:01 AM");
    expect(b.items.find((i) => i.id === "date.deadline")).toBeUndefined();
  });

  it("r37 chat log: ordinary bracketed text without speakers is kept", () => {
    const req = "Website with 3 pages [draft v2]. Budget $2,000 for the landing page.";
    const b = analyze(req);
    expect(b.request).toContain("[draft v2]");
    expect(b.items.some((i) => i.id === "feature.pages")).toBe(true);
  });

  it("r38 large input completes deterministically (bench sanity, rival parity)", () => {
    const big = ("We need a website with 5 pages and a contact form. ".repeat(400)) + "Budget $9,000.";
    const start = performance.now();
    const a = analyze(big);
    expect(performance.now() - start).toBeLessThan(5000);
    expect(a.items.length).toBeLessThanOrEqual(60);
    expect(analyze(big)).toEqual(a);
  });

  it("r39 ordinal and month-first dates are real deadlines", () => {
    const a = analyze("Landing page with 4 sections. Deadline is March 15th, strict.");
    expect(a.items.find((i) => i.id === "date.deadline")?.label).toBe("confirmed");
    const b = analyze("Website with 3 pages. Deadline is the 20th of March.");
    expect(b.items.find((i) => i.id === "date.deadline")?.label).toBe("confirmed");
  });

  it("r40 Hinglish relative dates and durations register as (unclear) deadlines", () => {
    const a = analyze("Brochures chahiye, 2 page. Kal EOD tak final file chahiye, urgent hai.");
    expect(a.items.find((i) => i.id === "date.deadline")?.label).toBe("unclear");
    const b = analyze("Shop website chahiye, 8 pages. Budget 1,00,000. Deadline 30 din me.");
    expect(b.items.some((i) => i.id === "date.deadline" || i.id === "decision.deadline")).toBe(true);
  });

  it("r41 'not just a blog' is not an exclusion (battery2)", () => {
    const b = analyze("Not just a blog — a full shop with checkout too. 6 pages total.");
    expect(b.items.find((i) => i.id === "feature.blog-exclusion")).toBeUndefined();
    expect(b.items.some((i) => i.id === "feature.blog")).toBe(true);
  });

  it("r42 Hinglish responsibility ('content hum denge') confirms content ownership", () => {
    const b = analyze("Website banana hai, 5 pages. Content hum denge, photos bhi hum bhej denge.");
    expect(b.items.some((i) => i.id === "responsibility.content")).toBe(true);
  });

  it("r43 grouped phone formats (2-3-5 dashes) are masked, no leak (fuzz round 3)", () => {
    const b = analyze("Call +91 98-765-43210 or mail old@1990s-mail.co.uk — website, 3 pages, $900 budget.");
    expect(b.request).not.toContain("98-765-43210");
    expect(b.request).not.toContain("1990s-mail");
    expect(b.stats.piiMasked).toBeGreaterThanOrEqual(2);
  });

  it("r26 a clean request is untouched (no masking, no counter)", () => {
    const req = "Landing page with 3 sections, deadline 2026-01-10, budget $2,000.";
    const b = analyze(req);
    expect(b.request).toBe(req);
    expect(b.stats.piiMasked).toBeUndefined();
  });
});
