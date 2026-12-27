import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LEXICON } from "../../engine/lexicon";
import type { BriefItem } from "../../engine/types";
import { TreeNode } from "./TreeNode";
import {
  collectTreeEdges,
  connectorPath,
  nextNodeIndex,
  orderedTreeIds,
  type Box,
  type TreeEdge,
} from "../treeLayout";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function priorityIndex(id: string): number {
  const i = LEXICON.priorityOrder.indexOf(id);
  return i === -1 ? LEXICON.priorityOrder.length : i;
}

interface Connector {
  key: string;
  edge: TreeEdge;
  d: string;
}

function Group({
  title,
  hint,
  items,
  onAccept,
  highlighted,
  activeId,
  tabbableId,
  onSelect,
  challenge,
  onChallenge,
  onRestore,
}: {
  title: string;
  hint?: string;
  items: BriefItem[];
  onAccept: (id: string) => void;
  highlighted: Set<string>;
  activeId?: string;
  tabbableId?: string;
  onSelect?: (id: string) => void;
  challenge?: { itemId: string; view: import("../honestyUi").ChallengeView } | null;
  onChallenge?: (id: string) => void;
  onRestore?: () => void;
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <h3 className="text-sm font-semibold text-slate-700">
        {title} ({items.length}){hint && <span className="font-normal text-slate-400"> - {hint}</span>}
      </h3>
      <div className="mt-2 space-y-2 border-l-2 border-slate-200 pl-3">
        {items.map((i) => (
          <TreeNode
            key={i.id}
            item={i}
            onAccept={onAccept}
            highlighted={highlighted.has(i.id)}
            active={activeId === i.id}
            tabbable={tabbableId === i.id}
            onSelect={onSelect}
            challenge={challenge}
            onChallenge={onChallenge}
            onRestore={onRestore}
          />
        ))}
      </div>
    </section>
  );
}

export function BriefTree({
  items,
  onAccept,
  highlighted,
  activeId,
  onSelect,
  challenge = null,
  onChallenge,
  onRestore,
}: {
  items: BriefItem[];
  onAccept: (id: string) => void;
  highlighted: Set<string>;
  activeId?: string;
  onSelect?: (id: string) => void;
  challenge?: { itemId: string; view: import("../honestyUi").ChallengeView } | null;
  onChallenge?: (id: string) => void;
  onRestore?: () => void;
}) {
  const deliverables = items.filter((i) => i.kind === "deliverable");
  const nested = items.filter((i) => i.kind === "feature" || i.kind === "constraint");
  const dates = items.filter((i) => i.kind === "date");
  const responsibilities = items.filter((i) => i.kind === "responsibility");
  const decisions = items
    .filter((i) => i.kind === "decision")
    .sort((a, b) => priorityIndex(a.id) - priorityIndex(b.id));
  const nestUnderDeliverable = deliverables.length === 1;

  const rootRef = useRef<HTMLDivElement>(null);
  const ordered = useMemo(() => orderedTreeIds(items), [items]);
  const edges = useMemo(() => collectTreeEdges(items), [items]);
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [dims, setDims] = useState({ w: 0, h: 0 });

  const tabbableId = activeId && ordered.includes(activeId) ? activeId : ordered[0];

  // Measure node boxes relative to the tree root so connectors follow resize,
  // wrapping and item changes; scrolling moves the overlay with its nodes.
  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let raf = 0;
    const measure = () => {
      const cRect = root.getBoundingClientRect();
      const boxes = new Map<string, Box>();
      for (const id of ordered) {
        const el = root.querySelector(`[data-node-id="${id}"]`);
        if (!(el instanceof HTMLElement)) continue;
        const r = el.getBoundingClientRect();
        boxes.set(id, {
          x: r.left - cRect.left,
          y: r.top - cRect.top,
          w: r.width,
          h: r.height,
        });
      }
      const w = root.clientWidth;
      const h = root.scrollHeight;
      const next: Connector[] = [];
      for (const edge of edges) {
        const d = connectorPath(edge, boxes, w, h);
        if (d) next.push({ key: `${edge.kind}:${edge.from}->${edge.to}`, edge, d });
      }
      setDims((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      setConnectors(next);
    };
    const schedule = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    ro?.observe(root);
    window.addEventListener("resize", schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [ordered, edges]);

  const select = (id: string) => onSelect?.(id);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    // Buttons inside a node keep their own Enter/Space behaviour.
    if (/^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
    const host = target.closest?.("[data-node-id]") as HTMLElement | null;
    if (!host || !rootRef.current?.contains(host)) return;
    const id = host.getAttribute("data-node-id") ?? "";
    const idx = ordered.indexOf(id);
    if (idx === -1) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      select(id);
      return;
    }
    const next = nextNodeIndex(e.key, idx, ordered.length);
    if (next === null) return;
    e.preventDefault();
    const nextEl = rootRef.current?.querySelector(
      `[data-node-id="${ordered[next]}"]`,
    ) as HTMLElement | null;
    if (next !== idx && nextEl) {
      nextEl.focus();
      if (typeof nextEl.scrollIntoView === "function") {
        nextEl.scrollIntoView({ block: "nearest" });
      }
    }
    select(ordered[next]);
  };

  return (
    <div
      ref={rootRef}
      data-tree-root="true"
      onKeyDown={onKeyDown}
      className="relative space-y-5 pr-6 pl-3"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-stone-500">
        <span className="text-rose-700">&mdash; conflict</span> &middot;{" "}
        <span className="text-stone-500">- - depends on</span> &middot; Arrows move between nodes
        &middot; Enter pins the source span
      </p>

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        width={dims.w || "100%"}
        height={dims.h || "100%"}
        viewBox={dims.w && dims.h ? `0 0 ${dims.w} ${dims.h}` : undefined}
      >
        <defs>
          <marker
            id="tree-arrow"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 7 4 L 0 7 z" fill="#a8a29e" />
          </marker>
        </defs>
        {connectors.map(({ key, edge, d }) => {
          const active = activeId === edge.from || activeId === edge.to;
          const conflict = edge.kind === "conflict";
          return (
            <path
              key={key}
              data-edge={edge.kind}
              data-from={edge.from}
              data-to={edge.to}
              d={d}
              fill="none"
              stroke={conflict ? "#e11d48" : "#a8a29e"}
              strokeWidth={active ? 2.5 : conflict ? 1.75 : 1.25}
              strokeDasharray={conflict ? undefined : "4 3"}
              markerEnd={conflict ? undefined : "url(#tree-arrow)"}
              opacity={active ? 1 : 0.7}
            />
          );
        })}
      </svg>

      <div className="relative z-10 space-y-5">
        <section>
          <h3 className="text-sm font-semibold text-slate-700">
            Deliverables ({deliverables.length})
          </h3>
          <div className="mt-2 space-y-2 border-l-2 border-slate-200 pl-3">
            {deliverables.map((i) => (
              <div key={i.id}>
                <TreeNode
                  item={i}
                  onAccept={onAccept}
                  highlighted={highlighted.has(i.id)}
                  active={activeId === i.id}
                  tabbable={tabbableId === i.id}
                  onSelect={onSelect}
                  challenge={challenge}
                  onChallenge={onChallenge}
                  onRestore={onRestore}
                />
                {nestUnderDeliverable && nested.length > 0 && (
                  <div className="mt-2 space-y-2 border-l-2 border-slate-200 pl-3">
                    {nested.map((n) => (
                      <TreeNode
                        key={n.id}
                        item={n}
                        onAccept={onAccept}
                        highlighted={highlighted.has(n.id)}
                        active={activeId === n.id}
                        tabbable={tabbableId === n.id}
                        onSelect={onSelect}
                        challenge={challenge}
                        onChallenge={onChallenge}
                        onRestore={onRestore}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {!nestUnderDeliverable && (
          <Group
            title="Features and constraints"
            items={nested}
            onAccept={onAccept}
            highlighted={highlighted}
            activeId={activeId}
            tabbableId={tabbableId}
            onSelect={onSelect}
            challenge={challenge}
            onChallenge={onChallenge}
            onRestore={onRestore}
          />
        )}
        <Group
          title="Dates"
          items={dates}
          onAccept={onAccept}
          highlighted={highlighted}
          activeId={activeId}
          tabbableId={tabbableId}
          onSelect={onSelect}
          challenge={challenge}
          onChallenge={onChallenge}
          onRestore={onRestore}
        />
        <Group
          title="Responsibilities"
          items={responsibilities}
          onAccept={onAccept}
          highlighted={highlighted}
          activeId={activeId}
          tabbableId={tabbableId}
          onSelect={onSelect}
          challenge={challenge}
          onChallenge={onChallenge}
          onRestore={onRestore}
        />
        <Group
          title="Open decisions"
          hint="What the client must still answer"
          items={decisions}
          onAccept={onAccept}
          highlighted={highlighted}
          activeId={activeId}
          tabbableId={tabbableId}
          onSelect={onSelect}
          challenge={challenge}
          onChallenge={onChallenge}
          onRestore={onRestore}
        />
      </div>
    </div>
  );
}
