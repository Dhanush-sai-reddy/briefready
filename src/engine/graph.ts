import { LEXICON } from "./lexicon";
import type { ConflictPair } from "./contradictions";
import type { BriefItem } from "./types";

function addUnique(list: string[], id: string): void {
  if (!list.includes(id)) list.push(id);
}

/** Fill dependsOn / conflictsWith edges. Mutates the items in place. */
export function linkGraph(items: BriefItem[], conflicts: ConflictPair[]): void {
  const byId = new Map(items.map((i) => [i.id, i]));

  for (const item of items) {
    if (item.kind !== "decision") continue;
    const category = LEXICON.decisionCategories.find((c) => c.id === item.id);
    if (!category) continue;
    for (const dep of category.dependsOn) {
      if (byId.has(dep)) addUnique(item.dependsOn, dep);
    }
  }

  // A deliverable's contents hang off the page list.
  if (byId.has("decision.pages")) {
    for (const item of items) {
      if (item.kind === "deliverable") addUnique(item.dependsOn, "decision.pages");
    }
  }

  for (const { a, b } of conflicts) {
    const ia = byId.get(a);
    const ib = byId.get(b);
    if (!ia || !ib) continue;
    addUnique(ia.conflictsWith, b);
    addUnique(ib.conflictsWith, a);
  }
}
