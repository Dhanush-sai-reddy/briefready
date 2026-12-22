import { describe, it, expect } from 'vitest';
import { analyze } from '../analyze';

/**
 * Regression tests for negation + preexisting + vague-only handling.
 * These were hard breaks identified 22 Dec against the actual engine code.
 */
describe('negation + preexisting + vague-only (regression)', () => {
  // Negation: contractions now caught by negativePatterns
  it("'Don't need a website' => graceful path (no items, message)", () => {
    const b = analyze("Don't need a website.");
    expect(b.message).toContain("does not look like a project request");
    expect(b.items.length).toBe(0);
    expect(b.stats.confirmed).toBe(0);
    expect(b.stats.unclear).toBe(0);
  });

  // Preexisting: "already exists" / "I saw X" caught by isPreexisting
  it("'I saw a website about baking earlier' => graceful path", () => {
    const b = analyze("I saw a website about baking earlier. Can you call me tomorrow?");
    expect(b.message).toContain("does not look like a project request");
    expect(b.items.length).toBe(0);
  });

  it("'My website already exists and works fine' => graceful path", () => {
    const b = analyze("My website already exists and works fine.");
    expect(b.message).toContain("does not look like a project request");
    expect(b.items.length).toBe(0);
  });

  // Explicit constraints without deliverable: extracted, NO message
  it("'budget is 2k' => budget extracted, no message", () => {
    const b = analyze("budget is 2k");
    expect(b.message).toBeUndefined();
    expect(b.items.some((i) => i.id === "constraint.budget")).toBe(true);
  });

  it("'max $5k' => budget extracted, no message", () => {
    const b = analyze("max $5k");
    expect(b.message).toBeUndefined();
    expect(b.items.some((i) => i.id === "constraint.budget")).toBe(true);
  });

  it("'deadline 2026-01-10' => date extracted, no message", () => {
    const b = analyze("deadline 2026-01-10");
    expect(b.message).toBeUndefined();
    expect(b.items.some((i) => i.id === "date.deadline")).toBe(true);
  });

  it("'we provide copy' => responsibility extracted, no message", () => {
    const b = analyze("we provide copy");
    expect(b.message).toBeUndefined();
    expect(b.items.some((i) => i.id === "responsibility.content")).toBe(true);
  });

  // Vague-only without deliverable: decision items extracted, NO message
  it("'ASAP we need things done' => decision.deadline extracted, no message", () => {
    const b = analyze("ASAP we need things done.");
    expect(b.message).toBeUndefined();
    expect(b.items.some((i) => i.id === "decision.deadline")).toBe(true);
  });

  // Real deliverable: decisions shown, no message
  it("'Build a website. Call me tomorrow.' => deliverable recognized, decisions shown", () => {
    const b = analyze("Build a website. Call me tomorrow.");
    expect(b.message).toBeUndefined();
    expect(b.items.some((i) => i.id === "deliverable.website")).toBe(true);
    expect(b.items.some((i) => i.id === "decision.pages")).toBe(true);
  });

  // Negation with real deliverable: exclusion + real deliverable
  it("'Don't need login, but we need a dashboard' => login excluded, dashboard confirmed", () => {
    const b = analyze("Don't need login, but we need a dashboard.");
    const login = b.items.find((i) => i.id === "feature.login-exclusion");
    const dashboard = b.items.find((i) => i.id === "deliverable.dashboard");
    expect(login).toBeTruthy();
    expect(login?.label).toBe("unclear");
    expect(login?.negative).toBe(true);
    expect(dashboard?.label).toBe("confirmed");
  });

  // Contradiction detection still works
  it("'I want a blog and no blog' => both unclear, conflict detected", () => {
    const b = analyze("I want a blog and no blog.");
    const blog = b.items.find((i) => i.id === "feature.blog");
    const blogEx = b.items.find((i) => i.id === "feature.blog-exclusion");
    expect(blog?.label).toBe("unclear");
    expect(blogEx?.label).toBe("unclear");
    expect(blog?.conflictsWith).toContain("feature.blog-exclusion");
    expect(blogEx?.conflictsWith).toContain("feature.blog");
  });

  // Hinglish still works
  it("'Website chahiye. 5 pages. Budget flexible hai.' => works with Hinglish", () => {
    const b = analyze("Website chahiye. 5 pages. Budget flexible hai.");
    expect(b.message).toBeUndefined();
    expect(b.items.some((i) => i.id === "deliverable.website" && i.label === "confirmed")).toBe(true);
    expect(b.items.some((i) => i.id === "feature.pages" && i.label === "confirmed")).toBe(true);
    expect(b.items.some((i) => i.id === "constraint.budget" && i.label === "unclear")).toBe(true);
  });
});