import { test } from "vitest";
import { analyze } from "../src/engine/index.ts";
test("R1 PDF §5 demo-request probe", () => {
  const req = "Build a modern website quickly. We need a landing page and maybe a blog. Content will be ready soon. Budget is flexible.";
  const b = analyze(req);
  console.log("PROBE items=" + b.items.length, "coverage=" + b.stats.coverage, "C=" + b.stats.confirmed, "U=" + b.stats.unclear, "M=" + b.stats.missing, "Q=" + b.questions.length);
  for (const i of b.items) console.log("PROBE |", i.kind, i.label, "|", i.title);
});
