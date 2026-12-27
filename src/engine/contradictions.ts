import type { BriefItem } from "./types";

export interface ConflictPair {
  a: string;
  b: string;
}

function baseId(id: string): string {
  return id.replace(/(-exclusion|-alt(?:-\d+)?)$/, "");
}

/** Two items about the same thing where one is an exclusion of the other, or
 * two different stated values for the same field (base + `-alt`). */
export function findConflicts(items: BriefItem[]): ConflictPair[] {
  const pairs: ConflictPair[] = [];
  const seen = new Set<string>();
  for (const a of items) {
    for (const b of items) {
      if (a.id === b.id) continue;
      if (baseId(a.id) !== baseId(b.id)) continue;
      const key = [a.id, b.id].sort().join("--");
      if (seen.has(key)) continue;
      seen.add(key);
      pairs.push({ a: a.id, b: b.id });
    }
  }
  return pairs;
}
