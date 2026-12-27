import { LEXICON } from "../engine/lexicon";
import type { BriefItem } from "../engine/types";

export type TreeEdgeKind = "conflict" | "depends";

export interface TreeEdge {
  from: string;
  to: string;
  kind: TreeEdgeKind;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function priorityIndex(id: string): number {
  const i = LEXICON.priorityOrder.indexOf(id);
  return i === -1 ? LEXICON.priorityOrder.length : i;
}

/** Node ids in the order BriefTree renders them (keyboard traversal order). */
export function orderedTreeIds(items: BriefItem[]): string[] {
  const deliverables = items.filter((i) => i.kind === "deliverable");
  const nested = items.filter((i) => i.kind === "feature" || i.kind === "constraint");
  const dates = items.filter((i) => i.kind === "date");
  const responsibilities = items.filter((i) => i.kind === "responsibility");
  const decisions = items
    .filter((i) => i.kind === "decision")
    .sort((a, b) => priorityIndex(a.id) - priorityIndex(b.id));
  const nestUnderDeliverable = deliverables.length === 1;

  const ids: string[] = [];
  for (const d of deliverables) {
    ids.push(d.id);
    if (nestUnderDeliverable) for (const n of nested) ids.push(n.id);
  }
  if (!nestUnderDeliverable) for (const n of nested) ids.push(n.id);
  for (const d of dates) ids.push(d.id);
  for (const r of responsibilities) ids.push(r.id);
  for (const d of decisions) ids.push(d.id);
  return ids;
}

/** Conflict and depends-on edges between items that are actually rendered. */
export function collectTreeEdges(items: BriefItem[]): TreeEdge[] {
  const ids = new Set(items.map((i) => i.id));
  const edges: TreeEdge[] = [];
  const seen = new Set<string>();

  for (const item of items) {
    for (const otherId of item.conflictsWith) {
      if (!ids.has(otherId) || otherId === item.id) continue;
      const [from, to] = [item.id, otherId].sort();
      const key = `c:${from}--${to}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from, to, kind: "conflict" });
    }
  }
  for (const item of items) {
    for (const dep of item.dependsOn) {
      if (!ids.has(dep) || dep === item.id) continue;
      const key = `d:${item.id}->${dep}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from: item.id, to: dep, kind: "depends" });
    }
  }
  return edges;
}

/**
 * SVG path for one edge. Conflicts arc out to the right margin, depends-on
 * edges arc into the left margin; both stay inside the container width so
 * the 390px layout never gets horizontal scroll.
 */
export function connectorPath(
  edge: TreeEdge,
  boxes: Map<string, Box>,
  width: number,
  _height?: number,
): string | null {
  const a = boxes.get(edge.from);
  const b = boxes.get(edge.to);
  if (!a || !b) return null;
  if (edge.kind === "conflict") {
    const x1 = a.x + a.w;
    const y1 = a.y + a.h / 2;
    const x2 = b.x + b.w;
    const y2 = b.y + b.h / 2;
    const cx = Math.min(Math.max(0, width - 2), Math.max(x1, x2) + 16);
    return `M ${x1} ${y1} C ${cx} ${y1} ${cx} ${y2} ${x2} ${y2}`;
  }
  const x1 = a.x;
  const y1 = a.y + a.h / 2;
  const x2 = b.x;
  const y2 = b.y + b.h / 2;
  const cx = Math.max(1, Math.min(x1, x2) - 10);
  return `M ${x1} ${y1} C ${cx} ${y1} ${cx} ${y2} ${x2} ${y2}`;
}

/** Pure key mapping for roving node focus. Null means "not a navigation key". */
export function nextNodeIndex(key: string, index: number, length: number): number | null {
  if (length <= 0) return null;
  if (key === "ArrowDown" || key === "ArrowRight") return Math.min(length - 1, index + 1);
  if (key === "ArrowUp" || key === "ArrowLeft") return Math.max(0, index - 1);
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return null;
}
