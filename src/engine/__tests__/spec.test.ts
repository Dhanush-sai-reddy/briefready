import { describe, expect, it } from "vitest";
import { analyze } from "../analyze";
import { deriveInstance, detectType, exportLock, specFilesFor, validateSpec, type AcceptedEntry, type ProjectType } from "../spec";
import { answerQuestion } from "../honesty";
import { sha256 } from "../sha256";

const BAKERY =
  "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe. Also we already have a logo.";

function run(request: string, accepted: AcceptedEntry[] = [], edits: Record<string, string> = {}, override?: ProjectType) {
  const brief = analyze(request);
  const instance = deriveInstance(brief, accepted, edits, override);
  const result = validateSpec(instance, request);
  return { brief, instance, result };
}

describe("spec validator", () => {
  it("sync sha256 matches the known vector", () => {
    expect(sha256("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(sha256("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  });

  it("bakery: INVALID with 3-5 actionable errors and a quoted budget", () => {
    const { result } = run(BAKERY);
    expect(result.specId).toBe("ecommerce");
    expect(result.ok).toBe(false);
    const paths = result.errors.map((e) => e.path);
    expect(paths).toContain("deadline.value");
    expect(paths).toContain("pages[]");
    expect(paths).toContain("acceptance[]");
    expect(paths).not.toContain("budget.value");
    expect(paths).toContain("budget.model");
    expect(result.errors.length).toBeLessThanOrEqual(6);
  });

  it("budget is required when the request has none", () => {
    const { result } = run(
      "Build a website with 3 pages, deadline 2026-01-10, we provide copy, client signs off.",
    );
    const paths = result.errors.map((e) => e.path);
    expect(paths).toContain("budget");
    expect(paths).toContain("budget.value");
    expect(paths).toContain("budget.model");
  });

  it("f1 vague website: exact required paths are all reported", () => {
    const { result } = run("Build a modern website quickly.");
    const paths = result.errors.map((e) => e.path);
    for (const p of [
      "project.goal",
      "deadline.value",
      "deadline.kind",
      "budget",
      "budget.value",
      "budget.model",
      "acceptance[]",
      "pages[]",
      "contentOwner",
    ]) {
      expect(paths, p).toContain(p);
    }
  });

  it("accepting assumptions makes the bakery valid, each leaf sourced as assumption", () => {
    let accepted: AcceptedEntry[] = [];
    for (let n = 0; n < 6; n++) {
      const { result } = run(BAKERY, accepted);
      if (result.ok) break;
      const next = result.errors.filter((e) => e.path && e.suggestion);
      if (next.length === 0) break;
      accepted = [...accepted, ...next.map((e) => ({ path: e.path, value: e.suggestion!, itemId: e.itemId }))];
    }
    const { result, instance } = run(BAKERY, accepted);
    expect(result.ok).toBe(true);
    for (const a of accepted) expect(instance.values[a.path!].source).toBe("assumption");
  });

  it("invalid briefs never export a lock", () => {
    const { result } = run("Build a modern website quickly.");
    expect(result.ok).toBe(false);
    expect(exportLock(result, "Build a modern website quickly.")).toBeNull();
    const valid = run(BAKERY, [{ path: "pages[]", value: "5 pages" }]);
    if (valid.result.ok) expect(exportLock(valid.result, BAKERY)).not.toBeNull();
  });

  it("digest is deterministic and request-sensitive", () => {
    expect(run(BAKERY).result.digest).toBe(run(BAKERY).result.digest);
    expect(run(BAKERY).result.digest).not.toBe(run("Build a modern website quickly.").result.digest);
  });

  it("commerce adds payment.provider, non-commerce does not", () => {
    const shop = run(
      "We need an online shop with checkout, 5 products, $500 budget, deadline 2026-01-10, we provide content, client signs off.",
    );
    expect(shop.result.specId).toBe("ecommerce");
    expect(shop.result.errors.map((e) => e.path)).toContain("payment.provider");

    const site = run(
      "Build a website with 3 pages, $500 budget, deadline 2026-01-10, we provide copy, client signs off.",
    );
    expect(site.result.errors.map((e) => e.path)).not.toContain("payment.provider");
  });

  it("spec lock surfaces the decision ledger and the digest attests it", () => {
    const brief = analyze(BAKERY);
    const q = brief.questions.find((x) => x.options.length > 0);
    expect(q, "BAKERY should produce a question with options").toBeTruthy();
    const option = q!.options[0];
    const at = "2026-12-27T10:00:00.000Z";
    const answered = answerQuestion(brief, q!.id, option, option, undefined, at);
    const ledger = answered.ledger!;
    expect(ledger).toHaveLength(1);

    // Make the spec valid by accepting every suggested assumption.
    let accepted: AcceptedEntry[] = [];
    for (let n = 0; n < 8; n++) {
      const probe = validateSpec(deriveInstance(answered, accepted, {}), BAKERY, ledger);
      if (probe.ok) break;
      const next = probe.errors.filter((e) => e.path && e.suggestion);
      if (next.length === 0) break;
      accepted = [...accepted, ...next.map((e) => ({ path: e.path, value: e.suggestion!, itemId: e.itemId }))];
    }
    const instance = deriveInstance(answered, accepted, {});
    const result = validateSpec(instance, BAKERY, ledger);
    expect(result.ok).toBe(true);
    expect(result.decisions).toEqual([
      { questionId: q!.id, option, at, quote: option },
    ]);

    // Lock (only for valid specs) carries the decisions and the digest.
    const lock = exportLock(result, BAKERY);
    expect(lock).not.toBeNull();
    const parsed = JSON.parse(lock!);
    expect(parsed.decisions).toEqual([{ questionId: q!.id, option, at, quote: option }]);

    // Digest changes when the ledger changes, and is deterministic otherwise.
    const withoutLedger = validateSpec(instance, BAKERY);
    expect(result.digest).not.toBe(withoutLedger.digest);
    expect(validateSpec(instance, BAKERY, ledger).digest).toBe(result.digest);

    // An invalid spec never gets a lock, ledger or not.
    const invalid = validateSpec(deriveInstance(brief, [], {}), BAKERY, ledger);
    expect(invalid.ok).toBe(false);
    expect(exportLock(invalid, BAKERY)).toBeNull();
  });

  it("type detection and manual override", () => {
    const brief = analyze(BAKERY);
    expect(detectType(BAKERY, brief.items).id).toBe("ecommerce");
    const overridden = run(BAKERY, [], {}, "branding");
    expect(overridden.result.specId).toBe("branding");
    expect(specFilesFor("branding").map((f) => f.path)).toContain("formats[]");
    expect(specFilesFor("website").map((f) => f.path)).not.toContain("payment.provider");
  });
});
