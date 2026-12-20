import { describe, expect, it } from "vitest";
import fixturesJson from "../../../fixtures/requests.json";
import { analyze } from "../analyze";
import { answerQuestion, challengeLabel, runSelfAudit } from "../honesty";
import { deriveInstance, validateSpec } from "../spec";
import type { Brief } from "../types";

const BAKERY =
  "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe. Also we already have a logo.";

const AT = "2026-12-19T10:20:00.000Z";

function fixtures(): { id: string; request: string }[] {
  return (fixturesJson as { fixtures: { id: string; request: string }[] }).fixtures;
}

describe("Honesty Loop engine", () => {
  it("answerQuestion flips a missing decision to confirmed from the client's reply", () => {
    const brief = analyze(BAKERY);
    const q = brief.questions.find((x) => x.id === "q.pages")!;
    expect(q).toBeTruthy();
    expect(q.options).toContain("2-5 pages");

    const answered = answerQuestion(brief, q.id, "2-5 pages", "2-5 pages", undefined, AT);
    const item = answered.items.find((i) => i.id === "decision.pages")!;

    expect(item.label).toBe("confirmed");
    expect(item.provenance?.source).toBe("reply");
    expect(item.provenance?.evidence).toEqual({ text: "2-5 pages", start: 0, end: 9 });
    expect(item.provenance?.replyId).toBe(answered.ledger![0].id);
    expect(item.provenance?.at).toBe(AT);
    expect(item.detail).toContain("2-5 pages");
    expect(item.quote).toBeUndefined();

    expect(answered.stats.confirmed).toBe(brief.stats.confirmed + 1);
    expect(answered.stats.missing).toBe(brief.stats.missing - 1);
    expect(answered.stats.coverage).toBeGreaterThan(brief.stats.coverage);
    expect(answered.questions.find((x) => x.id === q.id)?.answered).toBe(true);
    expect(answered.ledger).toHaveLength(1);
    expect(answered.ledger![0]).toMatchObject({
      id: "reply:q.pages",
      questionId: "q.pages",
      option: "2-5 pages",
      replyText: "2-5 pages",
      evidence: { text: "2-5 pages", start: 0, end: 9 },
      itemIds: ["decision.pages"],
      at: AT,
    });

    // the input brief is untouched (pure)
    expect(brief.ledger).toBeUndefined();
    expect(brief.items.find((i) => i.id === "decision.pages")?.label).toBe("missing");
    expect(brief.questions.find((x) => x.id === q.id)?.answered).toBeUndefined();

    // the spec now knows the answered value, sourced as reply (not a request quote)
    const instance = deriveInstance(answered, [], {});
    expect(instance.values["pages[0]"]).toMatchObject({ value: "2-5 pages", source: "reply" });
    expect(instance.values["pages[0]"].quote).toBeUndefined();
    expect(
      validateSpec(instance, answered.request)
        .errors.map((e) => e.path)
        .filter((p) => p.startsWith("pages")),
    ).toEqual([]);
  });

  it("invariant 1b: reply evidence is byte-verified option text, never free text", () => {
    const brief = analyze(BAKERY);
    const q = brief.questions.find((x) => x.id === "q.pages")!;

    // free text that is not an option is never mapped to an item
    expect(answerQuestion(brief, q.id, "About five pages", "About five pages")).toEqual(brief);
    // the chosen option must appear byte-for-byte in the reply buffer
    expect(answerQuestion(brief, q.id, "2-5 pages", "whatever")).toEqual(brief);
    // a mismatching explicit span is rejected
    expect(answerQuestion(brief, q.id, "2-5 pages", "2-5 pages", { start: 0, end: 5 })).toEqual(brief);
    // an Evidence object whose text is not the option is rejected
    expect(
      answerQuestion(brief, q.id, "2-5 pages", "2-5 pages", { text: "2-5", start: 0, end: 9 }),
    ).toEqual(brief);
    // an unknown question is a no-op
    expect(answerQuestion(brief, "q.nope", "2-5 pages", "2-5 pages")).toEqual(brief);

    // valid: an explicit span inside a fuller reply message
    const reply = "Client says: we need 2-5 pages total";
    const start = reply.indexOf("2-5 pages");
    const end = start + "2-5 pages".length;
    const a = answerQuestion(brief, q.id, "2-5 pages", reply, { start, end });
    const item = a.items.find((i) => i.id === "decision.pages")!;
    const entry = a.ledger![0];

    expect(item.provenance?.source).toBe("reply");
    expect(item.provenance?.evidence).toEqual({ text: "2-5 pages", start, end });
    expect(entry.replyText.slice(entry.evidence.start, entry.evidence.end)).toBe(entry.option);
    expect(entry.evidence.text).toBe(entry.option);
    expect(item.quote).toBeUndefined();

    // a reply-backed item never borrows the request quote as reply evidence
    const vague = answerQuestion(brief, "q.vague.maybe", "Decide in or out, and write which", "Decide in or out, and write which");
    const ordering = vague.items.find((i) => i.id === "feature.ordering")!;
    expect(ordering.label).toBe("confirmed");
    expect(ordering.provenance?.source).toBe("reply");
    expect(ordering.provenance?.evidence?.text).toBe("Decide in or out, and write which");
    const ledger = vague.ledger![0];
    expect(ledger.replyText.slice(ledger.evidence.start, ledger.evidence.end)).toBe(ledger.option);
    expect(ordering.quote?.text).toBe("maybe online ordering");
    expect(brief.request.slice(ordering.quote!.start, ordering.quote!.end)).toBe(ordering.quote!.text);

    // answering the same question twice is a no-op
    expect(answerQuestion(vague, "q.vague.maybe", "Decide in or out, and write which", "Decide in or out, and write which")).toEqual(vague);
  });

  it("challengeLabel: a request-backed label falls without its quote; the brief is untouched", () => {
    const brief = analyze(BAKERY);
    const beforeJson = JSON.stringify(brief);

    const r = challengeLabel(brief, "deliverable.form")!;
    expect(r.before.label).toBe("confirmed");
    expect(r.removedSource).toBe("request");
    expect(r.removedQuote?.text).toBe("contact form");
    expect(r.verdict).toBe("depended");
    expect(r.after === null || r.after.label !== "confirmed").toBe(true);
    expect(r.afterBrief.request).not.toBe(brief.request);
    expect(r.afterBrief.request.slice(r.removedQuote!.start, r.removedQuote!.end)).toBe(
      " ".repeat(r.removedQuote!.text.length),
    );
    expect(r.note).toContain("contact form");
    expect(r.note).toContain(`${r.removedQuote!.start}-${r.removedQuote!.end}`);
    expect(r.note).not.toMatch(/upheld|proven true|is true/i);

    // every confirmed item in the preview brief still satisfies invariant 1 against the masked request
    for (const i of r.afterBrief.items) {
      if (i.label !== "confirmed") continue;
      expect(i.quote).toBeTruthy();
      expect(r.afterBrief.request.slice(i.quote!.start, i.quote!.end)).toBe(i.quote!.text);
    }

    // original brief and the input request are untouched
    expect(JSON.stringify(brief)).toBe(beforeJson);
    expect(challengeLabel(brief, "does.not.exist")).toBeNull();

    // replies already accepted stay in the preview when a request quote is challenged
    const answered = answerQuestion(brief, "q.pages", "2-5 pages", "2-5 pages", undefined, AT);
    const r2 = challengeLabel(answered, "deliverable.form")!;
    expect(r2.verdict).toBe("depended");
    expect(r2.afterBrief.ledger?.map((e) => e.questionId)).toEqual(["q.pages"]);
    expect(r2.afterBrief.items.find((i) => i.id === "decision.pages")?.label).toBe("confirmed");
  });

  it("challengeLabel masks ALL occurrences from quoteSpans, not just one", () => {
    const req = "Landing page with 3 sections. Another 3 sections.";
    const brief = analyze(req);
    const item = brief.items.find((i) => i.id === "feature.sections")!;
    expect(item.label).toBe("unclear");
    expect(item.quoteSpans?.length).toBe(2);

    const r = challengeLabel(brief, "feature.sections")!;
    expect(r.removedSpans).toHaveLength(2);
    expect(r.verdict).toBe("depended");
    expect(r.after).toBeNull(); // the item disappears once every occurrence is gone
    for (const s of item.quoteSpans!) {
      expect(r.afterBrief.request.slice(s.start, s.end)).toBe(" ".repeat(s.end - s.start));
    }
    expect(r.afterBrief.items.some((i) => i.id === "feature.sections")).toBe(false);
  });

  it("challengeLabel on a reply-backed label removes the answer and replays remaining answers", () => {
    let brief = analyze(BAKERY);
    brief = answerQuestion(brief, "q.pages", "2-5 pages", "2-5 pages", undefined, AT);
    brief = answerQuestion(brief, "q.acceptance", "Client signs off", "Client signs off", undefined, AT);
    expect(brief.ledger).toHaveLength(2);
    expect(brief.items.find((i) => i.id === "decision.pages")?.label).toBe("confirmed");

    const r = challengeLabel(brief, "decision.pages")!;
    expect(r.removedSource).toBe("reply");
    expect(r.removedQuote?.text).toBe("2-5 pages");
    expect(r.verdict).toBe("depended");
    expect(r.after?.label).toBe("missing");
    // the request is never re-analyzed or masked on this path
    expect(r.afterBrief.request).toBe(BAKERY);
    expect(r.note).toContain("client's reply");
    expect(r.note).toContain("original request");

    // the other answer survives, replayed through the answerQuestion pipeline
    expect(r.afterBrief.ledger?.map((e) => e.questionId)).toEqual(["q.acceptance"]);
    const acc = r.afterBrief.items.find((i) => i.id === "decision.acceptance")!;
    expect(acc.label).toBe("confirmed");
    expect(acc.provenance?.source).toBe("reply");
    expect(acc.provenance?.evidence?.text).toBe("Client signs off");
    expect(r.afterBrief.questions.find((q) => q.id === "q.pages")?.answered).not.toBe(true);
    expect(r.afterBrief.questions.find((q) => q.id === "q.acceptance")?.answered).toBe(true);

    // replaying keeps the stats consistent and the source brief untouched
    expect(r.afterBrief.stats.confirmed).toBe(
      r.afterBrief.items.filter((i) => i.label === "confirmed").length,
    );
    expect(brief.ledger).toHaveLength(2);
    expect(brief.items.find((i) => i.id === "decision.pages")?.label).toBe("confirmed");
  });

  it("independent verdict is neutral: supported elsewhere, never upheld or true", () => {
    const req = "We need an e-commerce website. The website should have 3 pages.";
    const brief = analyze(req);
    const r = challengeLabel(brief, "deliverable.website")!;
    expect(r.verdict).toBe("independent");
    expect(r.after?.label).toBe("confirmed");
    expect(r.removedQuote?.text).toBe("e-commerce website");
    expect(r.afterBrief.request.slice(r.removedQuote!.start, r.removedQuote!.end)).toBe(
      " ".repeat(r.removedQuote!.text.length),
    );
    expect(r.note).toMatch(/supported elsewhere/i);
    expect(r.note).not.toMatch(/upheld|proven true|is true/i);
    expect(r.afterBrief.items.some((i) => i.id === "deliverable.website" && i.label === "confirmed")).toBe(true);
  });

  it("self-audit counter is computed from the audit; independent never enters the numerator", () => {
    const brief = analyze("We need an e-commerce website. The website should have 3 pages.");
    const audit = runSelfAudit(brief);
    expect(audit.total).toBe(2);
    expect(audit.collapsed).toBe(1);
    expect(audit.independent).toBe(1);
    expect(audit.summary).toBe("1 of 2 request-backed labels collapsed without their quote; 1 independent");
    expect(audit.entries.filter((e) => e.verdict === "depended").length).toBe(audit.collapsed);
    expect(audit.entries.find((e) => e.itemId === "deliverable.website")?.verdict).toBe("independent");
    expect(audit.entries.find((e) => e.itemId === "feature.pages")?.verdict).toBe("depended");

    // bakery: every request-backed label collapses; missing decisions are not in Y
    const bakery = analyze(BAKERY);
    const ba = runSelfAudit(bakery);
    expect(ba.total).toBe(8);
    expect(ba.collapsed + ba.independent).toBe(ba.total);
    expect(ba.collapsed).toBe(ba.entries.filter((e) => e.verdict === "depended").length);
    expect(ba.summary).toBe(
      `${ba.collapsed} of ${ba.total} request-backed labels collapsed without their quote; ${ba.independent} independent`,
    );
    expect(ba.entries.some((e) => e.itemId.startsWith("decision.pages"))).toBe(false);

    // reply-backed labels are not request-backed: answering a missing decision does not change Y
    const answered = answerQuestion(bakery, "q.pages", "2-5 pages", "2-5 pages");
    const aa = runSelfAudit(answered);
    expect(aa.total).toBe(ba.total);
    expect(aa.summary).toBe(ba.summary);
  });

  it("contradiction answer keeps the chosen statement, clears the edge, and is deterministic", () => {
    const brief = analyze("We need a blog. Actually no blog for now.");
    const cq = brief.questions.find((q) => q.source === "contradiction")!;
    const [firstId, secondId] = cq.unblocks;

    const kept = answerQuestion(brief, cq.id, "Keep the second statement", "Keep the second statement", undefined, AT);
    const second = kept.items.find((i) => i.id === secondId)!;
    const first = kept.items.find((i) => i.id === firstId)!;
    expect(second.label).toBe("confirmed");
    expect(second.provenance?.source).toBe("reply");
    expect(second.conflictsWith).toEqual([]);
    expect(first.conflictsWith).toEqual([]);
    expect(first.label).toBe("unclear");
    expect(kept.questions.find((q) => q.id === cq.id)?.answered).toBe(true);
    expect(kept.ledger).toHaveLength(1);
    expect(kept.stats.confirmed).toBe(1);

    const a1 = answerQuestion(brief, "q.budget", "Hourly", "Hourly", undefined, AT);
    const a2 = answerQuestion(brief, "q.budget", "Hourly", "Hourly", undefined, AT);
    expect(a1).toEqual(a2);
    expect(JSON.stringify(a1)).toBe(JSON.stringify(a2));

    const c1 = challengeLabel(a1, "decision.budget")!;
    const c2 = challengeLabel(a1, "decision.budget")!;
    expect(c1).toEqual(c2);
    expect(JSON.stringify(c1)).toBe(JSON.stringify(c2));
    expect(c1.removedSource).toBe("reply");
    expect(c1.verdict).toBe("depended");
    expect(c1.after?.label).toBe("missing");
  });

  it("invariant sweep over all fixtures: provenance, byte-verified replies, challenge verdicts", () => {
    for (const f of fixtures()) {
      const brief = analyze(f.request);
      const beforeJson = JSON.stringify(brief);
      for (const item of brief.items) {
        if (item.quote) {
          expect(item.provenance, `${f.id} ${item.id}`).toEqual({ source: "request", evidence: item.quote });
        } else {
          expect(item.provenance, `${f.id} ${item.id} no quote`).toBeUndefined();
        }
      }

      // challenge every request-backed item: pure, explicit verdict, preview invariants hold
      for (const item of brief.items) {
        if (!item.quote && !(item.quoteSpans && item.quoteSpans.length > 0)) continue;
        const r = challengeLabel(brief, item.id)!;
        expect(r, `${f.id} ${item.id}`).toBeTruthy();
        expect(JSON.stringify(brief)).toBe(beforeJson);
        const survived = r.after !== null && r.after.label === r.before.label;
        expect(r.verdict).toBe(survived ? "independent" : "depended");
        for (const it of r.afterBrief.items) {
          if (it.label !== "confirmed") continue;
          expect(it.quote, `${f.id} after ${it.id} confirmed without quote`).toBeTruthy();
          expect(r.afterBrief.request.slice(it.quote!.start, it.quote!.end)).toBe(it.quote!.text);
        }
      }

      // answer every question with its first option; invariant 1/1b and stats hold throughout
      let answered: Brief = brief;
      for (const q of brief.questions) {
        if (q.options.length === 0) continue;
        const option = q.options[0];
        const beforeLedger = answered.ledger?.length ?? 0;
        answered = answerQuestion(answered, q.id, option, option);
        const ledger = answered.ledger ?? [];
        if (ledger.length > beforeLedger) {
          const entry = ledger[ledger.length - 1];
          expect(entry.questionId).toBe(q.id);
          expect(entry.evidence.text).toBe(option);
          expect(entry.replyText.slice(entry.evidence.start, entry.evidence.end)).toBe(option);
        }
        for (const it of answered.items) {
          if (it.label === "confirmed") {
            if (it.provenance?.source === "reply") {
              const e = ledger.find((x) => x.id === it.provenance!.replyId)!;
              expect(e, `${f.id} ${it.id} reply without ledger entry`).toBeTruthy();
              expect(it.provenance?.evidence?.text).toBe(e.option);
              expect(e.replyText.slice(it.provenance!.evidence!.start, it.provenance!.evidence!.end)).toBe(e.option);
            } else {
              expect(it.quote, `${f.id} ${it.id} confirmed without request quote`).toBeTruthy();
              expect(answered.request.slice(it.quote!.start, it.quote!.end)).toBe(it.quote!.text);
            }
          }
          if (it.quote) {
            expect(answered.request.slice(it.quote.start, it.quote.end)).toBe(it.quote.text);
          }
        }
        expect(answered.stats.confirmed).toBe(answered.items.filter((i) => i.label === "confirmed").length);
        expect(answered.stats.unclear).toBe(answered.items.filter((i) => i.label === "unclear").length);
        expect(answered.stats.missing).toBe(answered.items.filter((i) => i.label === "missing").length);
      }
      expect(JSON.stringify(brief)).toBe(beforeJson);
    }
  });

  it("spec stays honest: reply-sourced values are valid but never shown as request quotes", () => {
    const brief = analyze(BAKERY);
    const answered = answerQuestion(brief, "q.pages", "2-5 pages", "2-5 pages");
    const instance = deriveInstance(answered, [], {});
    for (const [path, v] of Object.entries(instance.values)) {
      if (v.source !== "reply") continue;
      expect(v.quote, `${path} reply value must not carry a request quote`).toBeUndefined();
    }
    const result = validateSpec(instance, answered.request);
    expect(result.errors.map((e) => e.path).filter((p) => p.startsWith("pages"))).toEqual([]);
  });
});
