import { describe, expect, it } from "vitest";
import { analyze } from "../analyze";
import {
  applyClientReply,
  decodeClientLink,
  encodeClientLink,
  formatClientReply,
  parseClientReply,
} from "../share";

const BAKERY =
  "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe. Also we already have a logo.";

describe("client answer link (rival-parity, 22 Dec)", () => {
  it("s1 encode/decode round-trips the open questions only", () => {
    const brief = analyze(BAKERY);
    const hash = encodeClientLink(brief);
    expect(hash).toBeTruthy();
    expect(hash!.startsWith("#client=")).toBe(true);
    const payload = decodeClientLink(hash!);
    expect(payload).not.toBeNull();
    expect(payload!.qs.length).toBe(brief.questions.filter((q) => !q.answered).length);
    expect(payload!.qs.length).toBeGreaterThan(0);
    for (const q of payload!.qs) {
      expect(typeof q.id).toBe("string");
      expect(Array.isArray(q.options)).toBe(true);
    }
  });

  it("s2 garbage or tampered hashes decode to null, never a partial view", () => {
    expect(decodeClientLink("#client=!!!not-base64!!!")).toBeNull();
    expect(decodeClientLink("#client=")).toBeNull();
    expect(decodeClientLink("#other=abc")).toBeNull();
    expect(decodeClientLink("")).toBeNull();
  });

  it("s3 a pasted client reply flips matched labels with reply provenance", () => {
    const brief = analyze(BAKERY);
    const payload = decodeClientLink(encodeClientLink(brief)!);
    expect(payload).not.toBeNull();
    // Client taps the first option of the first question that has options.
    const target = payload!.qs.find((q) => q.options.length > 0)!;
    const reply = formatClientReply(payload!, { [target.id]: target.options[0] });
    expect(reply).toContain(target.options[0]);

    const matches = parseClientReply(brief, reply);
    expect(matches).toEqual([{ questionId: target.id, option: target.options[0] }]);

    const next = applyClientReply(brief, reply);
    const flipped = next.items.find((i) => i.provenance?.source === "reply");
    expect(flipped, "some item must flip to reply provenance").toBeTruthy();
    expect(flipped!.label).toBe("confirmed");
    expect(next.ledger?.some((e) => e.questionId === target.id && e.itemIds.includes(flipped!.id)))
      .toBe(true);
    // Invariant 1b: the evidence is the option byte-for-byte inside the reply.
    expect(reply.slice(flipped!.provenance!.evidence!.start, flipped!.provenance!.evidence!.end))
      .toBe(target.options[0]);
    expect(next.ledger?.length).toBeGreaterThanOrEqual(1);
  });

  it("s4 free text that happens to contain no option changes nothing", () => {
    const brief = analyze(BAKERY);
    const next = applyClientReply(brief, "1. whatever works for you, thanks!");
    expect(next).toBe(brief);
  });

  it("s5 an all-answered brief encodes to null (no empty client page)", () => {
    const brief = analyze("Landing page with 3 sections, deadline 2026-01-10, we provide copy.");
    const answered = {
      ...brief,
      questions: brief.questions.map((q) => ({ ...q, answered: true })),
    };
    expect(encodeClientLink(answered)).toBeNull();
  });
});
