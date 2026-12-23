import { describe, expect, it } from "vitest";
import { analyze } from "../analyze";
import { deriveInstance, detectType, exportLock, validateSpec } from "../spec";
import {
  applyClientReply,
  decodeClientLink,
  encodeClientLink,
  formatClientReply,
} from "../share";
import { briefToMarkdown, questionsToText } from "../../ui/exportBrief";

/**
 * End-to-end logic journey (rival-parity with swiftcoder0's workflow tests
 * and John's audit-lifecycle): one request through the whole product —
 * analyze → share link → client answers → import → spec validation →
 * export — asserting the invariants at every hop. Browser rendering is
 * covered separately by scripts/smoke.mjs.
 */
const BAKERY =
  "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe. Also we already have a logo.";

describe("golden journey: paste to exported brief", () => {
  it("j1 bakery: analyze → client link → reply import → spec → clean export", () => {
    const brief = analyze(BAKERY);
    expect(brief.items.length).toBeGreaterThanOrEqual(10);
    expect(brief.stats.quotesVerified).toBeGreaterThan(0);
    expect(brief.stats.quotesRejected).toBe(0);

    // Client opens the zero-server link and taps the first option everywhere
    // a real option exists; questions without options stay open (honest).
    const payload = decodeClientLink(encodeClientLink(brief)!);
    expect(payload).not.toBeNull();
    const picks: Record<string, string> = {};
    for (const q of payload!.qs) {
      if (q.options.length > 0) picks[q.id] = q.options[0];
    }
    const reply = formatClientReply(payload!, picks);
    const afterReply = applyClientReply(brief, reply);

    // Labels flipped only where a byte-exact option matched, with provenance.
    const flipped = afterReply.items.filter((i) => i.provenance?.source === "reply");
    expect(flipped.length).toBeGreaterThan(0);
    for (const f of flipped) {
      expect(f.label).toBe("confirmed");
      expect(reply.slice(f.provenance!.evidence!.start, f.provenance!.evidence!.end))
        .toBe(f.provenance!.evidence!.text);
    }
    // Untouched items keep request provenance.
    expect(afterReply.items.some((i) => i.provenance?.source === "request")).toBe(true);

    // Spec layer sees the replied brief; lock stays null while invalid.
    const detection = detectType(afterReply.request, afterReply.items);
    const instance = deriveInstance(afterReply, [], {});
    const result = validateSpec(instance, afterReply.request);
    expect(result.specId).toBe(detection.id);
    if (!result.ok) expect(exportLock(result, afterReply.request)).toBeNull();

    // Export contains no markup executables and no PII (none present here,
    // but the export path is the same one PII tests exercise).
    const md = briefToMarkdown(afterReply, afterReply.items, []);
    expect(md).not.toContain("<script");
    expect(questionsToText(afterReply)).toContain("?");
  });

  it("j2 challenge after reply: removing the reply collapses reply-backed labels only", async () => {
    const { challengeLabel } = await import("../honesty");
    const brief = analyze(BAKERY);
    const payload = decodeClientLink(encodeClientLink(brief)!);
    const target = payload!.qs.find((q) => q.options.length > 0)!;
    const reply = formatClientReply(payload!, { [target.id]: target.options[0] });
    const after = applyClientReply(brief, reply);
    const flipped = after.items.find((i) => i.provenance?.source === "reply");
    expect(flipped).toBeTruthy();
    const verdict = challengeLabel(after, flipped!.id);
    expect(verdict?.verdict).toBe("depended");
    expect(verdict?.removedSource).toBe("reply");
  });

  it("j3 determinism across the whole journey", () => {
    const run = () => {
      const brief = analyze(BAKERY);
      const payload = decodeClientLink(encodeClientLink(brief)!);
      const picks: Record<string, string> = {};
      for (const q of payload!.qs) if (q.options.length > 0) picks[q.id] = q.options[0];
      return applyClientReply(brief, formatClientReply(payload!, picks));
    };
    expect(run()).toEqual(run());
  });
});
