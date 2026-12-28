import { describe, expect, it } from "vitest";
import { analyze } from "../analyze";
import { answerQuestion } from "../honesty";

/**
 * R3 late competitor delta: John pushed a Hinglish lexical pack on 27 Dec.
 * These tests hold real Indian-English / Hinglish and Indian number/date
 * format support in our engine (parity plus canonical value conflict).
 */
describe("Hinglish deadlines and scheduling", () => {
  it("turns 'kal tak' into an unclear deadline with a calendar-date question", () => {
    const b = analyze("Mujhe ek bakery website chahiye. Website kal tak chahiye.");
    const date = b.items.find((i) => i.id === "date.deadline");
    expect(date).toBeTruthy();
    expect(date!.label).toBe("unclear");
    expect(date!.quote?.text).toBe("kal tak");
    const q = b.questions.find((x) => x.unblocks.includes("date.deadline"));
    expect(q).toBeTruthy();
    const option = q!.options[0];
    const a = answerQuestion(b, q!.id, option, `Client: ${option}`);
    expect(a.items.find((i) => i.id === "date.deadline")!.label).toBe("confirmed");
  });

  it("flags 'parso' as a relative deadline that needs a real date", () => {
    const b = analyze("Website parso launch karna hai.");
    const date = b.items.find((i) => i.id === "date.deadline");
    expect(date).toBeTruthy();
    expect(date!.label).toBe("unclear");
    expect(date!.quote?.text.toLowerCase()).toContain("parso");
    expect(b.questions.some((q) => q.unblocks.includes("date.deadline"))).toBe(true);
  });

  it("does not turn Hinglish scheduling talk into a deadline", () => {
    const b = analyze("Kal baat karte hain, website chahiye.");
    expect(b.items.some((i) => i.id === "date.deadline")).toBe(false);
    expect(b.questions.some((q) => /q\.vague\.(kal|parso)/.test(q.id))).toBe(false);
  });

  it("flags 'turant' / 'fatafat' as vague urgency, not a date", () => {
    for (const term of ["turant", "fatafat"]) {
      const b = analyze(`Website ${term} chahiye.`);
      const q = b.questions.find(
        (x) => x.id.startsWith("q.vague.") && x.text.toLowerCase().includes(term),
      );
      expect(q, term).toBeTruthy();
    }
  });
});

describe("Hinglish risk terms", () => {
  it("flags 'aap dekh lo' as a deferred decision", () => {
    const b = analyze("Website bana do, design aap dekh lo.");
    const q = b.questions.find(
      (x) => x.id.startsWith("q.vague.") && x.text.toLowerCase().includes("aap dekh lo"),
    );
    expect(q).toBeTruthy();
    expect(q!.options[0].toLowerCase()).toContain("decide");
  });

  it("flags 'thoda sasta' as a commercial risk", () => {
    const b = analyze("Website chahiye, thoda sasta kar do.");
    const q = b.questions.find(
      (x) => x.id.startsWith("q.vague.") && x.text.toLowerCase().includes("thoda sasta"),
    );
    expect(q).toBeTruthy();
    expect(q!.options[0].toLowerCase()).toMatch(/payment|revision|ceiling/);
  });

  it("flags 'wagera' as elastic scope", () => {
    const b = analyze("Landing page, contact form, gallery wagera chahiye.");
    const q = b.questions.find(
      (x) => x.id.startsWith("q.vague.") && x.text.toLowerCase().includes("wagera"),
    );
    expect(q).toBeTruthy();
    expect(q!.options[0].toLowerCase()).toContain("list every page");
  });

  it("flags 'lagbhag' as an approximate number", () => {
    const b = analyze("Budget lagbhag ₹50,000 hai.");
    expect(b.items.find((i) => i.id === "constraint.budget")?.quote?.text).toContain("₹50,000");
    expect(
      b.questions.some(
        (x) => x.id.startsWith("q.vague.") && x.text.toLowerCase().includes("lagbhag"),
      ),
    ).toBe(true);
  });

  it("flags 'swiggy jaisa' as an unscoped reference", () => {
    const b = analyze("Food delivery app banao, Swiggy jaisa.");
    const q = b.questions.find(
      (x) => x.id.startsWith("q.vague.") && x.text.toLowerCase().includes("swiggy jaisa"),
    );
    expect(q).toBeTruthy();
  });
});

describe("Indian currency formats", () => {
  it("recognises ₹, Rs., INR and plain-number forms", () => {
    for (const phrase of ["₹65,000", "Rs. 65,000", "Rs 65,000", "INR 65,000", "65,000 rupees"]) {
      const b = analyze(`Website chahiye. Budget ${phrase}.`);
      const budget = b.items.find((i) => i.id === "constraint.budget");
      expect(budget, phrase).toBeTruthy();
      expect(budget!.quote?.text, phrase).toBe(phrase);
    }
  });

  it("treats the same amount in different formats as one value, not a conflict", () => {
    for (const [a, c] of [
      ["₹65,000", "Rs 65,000"],
      ["₹50,000", "50 hazaar"],
      ["₹1,50,000", "1.5 lakh"],
      ["1.5 lakh", "dedh lakh"],
    ]) {
      const b = analyze(`Budget ${a}. Budget ${c}.`);
      expect(b.items.some((i) => i.id === "constraint.budget-alt"), `${a} == ${c}`).toBe(false);
      expect(b.questions.some((q) => q.source === "contradiction"), `${a} == ${c}`).toBe(false);
    }
  });

  it("treats different Indian amounts as a conflict and names both values", () => {
    const b = analyze("Budget 1.5 lakh. Budget ₹2,00,000.");
    const alt = b.items.find((i) => i.id === "constraint.budget-alt");
    expect(alt).toBeTruthy();
    const q = b.questions.find((x) => x.source === "contradiction")!;
    expect(q.text).toContain("1.5 lakh");
    expect(q.text).toContain("₹2,00,000");
    const option = q.options[1];
    const a = answerQuestion(b, q.id, option, `Client: ${option}`);
    expect(a.items.find((i) => i.id === "constraint.budget-alt")!.label).toBe("confirmed");
    expect(a.items.find((i) => i.id === "constraint.budget")!.reason).toContain("kept the other");
  });
});

describe("Indian date formats", () => {
  it("canonicalises dd/mm/yyyy and treats the same day in another format as equal", () => {
    const same = analyze("Deadline 15/03/2026. Deadline 15 March 2026.");
    expect(same.items.some((i) => i.id === "date.deadline-alt")).toBe(false);
    expect(same.questions.some((q) => q.source === "contradiction")).toBe(false);
  });

  it("two different slash dates become a value conflict naming both", () => {
    const b = analyze("Deadline 15/03/2026. Deadline 20 March 2026.");
    const alt = b.items.find((i) => i.id === "date.deadline-alt");
    expect(alt).toBeTruthy();
    expect(alt!.quote?.text).toBe("20 March 2026");
    const q = b.questions.find((x) => x.source === "contradiction")!;
    expect(q.text).toContain("15/03/2026");
    expect(q.text).toContain("20 March 2026");
  });

  it("recognises dash dates with a four-digit year", () => {
    const b = analyze("Deadline 15-03-2026. Deadline 20-03-2026.");
    expect(b.items.filter((i) => i.kind === "date").length).toBe(2);
    expect(b.questions.some((q) => q.source === "contradiction")).toBe(true);
  });
});

describe("Hinglish gaps from pack re-check (28 Dec)", () => {
  it("'kareeb'/'takreeban' hedge a count to approximate and are flagged", () => {
    for (const term of ["kareeb", "takreeban"]) {
      const b = analyze(`Website me ${term} 5 pages honge.`);
      expect(b.items.find((i) => i.id === "feature.pages")?.label, term).toBe("unclear");
      expect(
        b.questions.some((x) => x.id.startsWith("q.vague.") && x.text.toLowerCase().includes(term)),
        term,
      ).toBe(true);
    }
  });

  it("'is hafte' and '2 mahine' are deadlines; '2 mahine' needs a calendar date question only via vague path", () => {
    const a = analyze("Website is hafte me ready kar do.");
    expect(a.items.find((i) => i.id === "date.deadline")?.label).toBe("unclear");
    const b = analyze("Website 2 mahine me chahiye.");
    expect(b.items.find((i) => i.id === "date.deadline")?.label).toBe("confirmed");
  });

  it("UPI payment and GST billing are definite features", () => {
    const b = analyze("Website me UPI payment aur GST billing chahiye.");
    expect(b.items.some((i) => i.id === "feature.payment")).toBe(true);
    expect(b.items.some((i) => i.id === "feature.billing")).toBe(true);
  });
});
