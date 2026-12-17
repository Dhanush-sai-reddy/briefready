import type { BriefItem } from "../../engine/types";
import { TreeNode } from "./TreeNode";

const GROUPS: { title: string; hint: string; filter: (i: BriefItem) => boolean }[] = [
  { title: "Scope", hint: "What the project is", filter: (i) => i.kind === "deliverable" },
  {
    title: "Deliverables and details",
    hint: "Features, constraints, dates, responsibilities",
    filter: (i) => ["feature", "constraint", "date", "responsibility"].includes(i.kind),
  },
  { title: "Open decisions", hint: "What the client must still answer", filter: (i) => i.kind === "decision" },
];

export function BriefTree({
  items,
  onAccept,
}: {
  items: BriefItem[];
  onAccept: (id: string) => void;
}) {
  return (
    <div className="space-y-5">
      {GROUPS.map((g) => {
        const groupItems = items.filter(g.filter);
        if (groupItems.length === 0) return null;
        return (
          <section key={g.title}>
            <h3 className="text-sm font-semibold text-slate-700">
              {g.title} <span className="font-normal text-slate-400">- {g.hint}</span>
            </h3>
            <div className="mt-2 space-y-2 border-l-2 border-slate-200 pl-3">
              {groupItems.map((i) => (
                <TreeNode key={i.id} item={i} onAccept={onAccept} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
