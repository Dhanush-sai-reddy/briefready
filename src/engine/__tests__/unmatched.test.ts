import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { analyze } from "../analyze";
import { findUnmatchedClauses } from "../unmatched";
import { briefReducer, type BriefState } from "../../ui/state/briefStore";
import { briefToMarkdown } from "../../ui/exportBrief";
import { UnmatchedClauses } from "../../ui/components/UnmatchedClauses";

describe("unmatched clauses: nothing silently dropped", () => {
  it("keeps a clause that matches no item, with exact offsets", () => {
    const req = "We need a website. Also please send a poster.";
    const b = analyze(req);
    expect(b.unmatched).toBeTruthy();
    const poster = b.unmatched!.find((c) => /poster/i.test(c.text));
    expect(poster).toBeTruthy();
    expect(req.slice(poster!.start, poster!.end)).toBe(poster!.text);
    expect(poster!.text).toBe("Also please send a poster");
    // the matched website clause is not in the tray
    expect(b.unmatched!.some((c) => /need a website/i.test(c.text))).toBe(false);
  });

  it("returns no unmatched clauses when every clause is captured", () => {
    const b = analyze("Landing page with 3 sections, deadline 2026-01-10, we provide copy.");
    expect(b.unmatched ?? []).toEqual([]);
  });

  it("does not flag a clause just because its vague term is already surfaced", () => {
    const b = analyze("ASAP");
    expect((b.unmatched ?? []).some((c) => /asap/i.test(c.text))).toBe(false);
  });

  it("findUnmatchedClauses tolerates empty text and does not invent clauses", () => {
    expect(findUnmatchedClauses("   ", [])).toEqual([]);
    const b = analyze("We need a website.");
    expect(findUnmatchedClauses(b.request, b.items)).toEqual([]);
  });
});

describe("unmatched clauses: out-of-scope state + UI + export", () => {
  const base: BriefState = {
    request: "",
    brief: null,
    edits: {},
    accepted: [],
    specAssumptions: [],
    outOfScope: [],
    tab: "tree",
  };

  it("marks and restores a clause; re-analysis clears the marks", () => {
    const b = analyze("We need a website. Also please send a poster.");
    const clauseId = b.unmatched![0].id;
    const s1 = briefReducer(base, { type: "outOfScope", id: clauseId });
    expect(s1.outOfScope).toEqual([clauseId]);
    const s2 = briefReducer(s1, { type: "outOfScope", id: clauseId });
    expect(s2.outOfScope).toEqual([]);
    const s3 = briefReducer(s1, { type: "analyzed", brief: b });
    expect(s3.outOfScope).toEqual([]);
  });

  it("renders visible clause text with a mark out of scope button", () => {
    const b = analyze("We need a website. Also please send a poster.");
    const html = renderToStaticMarkup(
      createElement(UnmatchedClauses, {
        clauses: b.unmatched!,
        outOfScope: [],
        onToggle: () => {},
      }),
    );
    expect(html).toContain("Not captured as items");
    expect(html).toContain("Also please send a poster");
    expect(html).toContain("Mark out of scope");
  });

  it("exports unmatched clauses with their out-of-scope status, escaped", () => {
    const b = analyze("We need a website. Also send a <b>poster</b>.");
    const md = briefToMarkdown(b, b.items, []);
    expect(md).toContain("## Clauses not captured");
    expect(md).toContain("Also send a &lt;b&gt;poster&lt;/b&gt;.");
    const off = briefToMarkdown(b, b.items, [], { outOfScope: [b.unmatched![0].id] });
    expect(off).toContain("out of scope");
  });
});
