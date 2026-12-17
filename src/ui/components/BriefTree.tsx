import { LEXICON } from "../../engine/lexicon";
import type { BriefItem } from "../../engine/types";
import { TreeNode } from "./TreeNode";

function priorityIndex(id: string): number {
  const i = LEXICON.priorityOrder.indexOf(id);
  return i === -1 ? LEXICON.priorityOrder.length : i;
}

function Group({
  title,
  hint,
  items,
  onAccept,
}: {
  title: string;
  hint?: string;
  items: BriefItem[];
  onAccept: (id: string) => void;
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <h3 className="text-sm font-semibold text-slate-700">
        {title} ({items.length}){hint && <span className="font-normal text-slate-400"> - {hint}</span>}
      </h3>
      <div className="mt-2 space-y-2 border-l-2 border-slate-200 pl-3">
        {items.map((i) => (
          <TreeNode key={i.id} item={i} onAccept={onAccept} />
        ))}
      </div>
    </section>
  );
}

export function BriefTree({
  items,
  onAccept,
}: {
  items: BriefItem[];
  onAccept: (id: string) => void;
}) {
  const deliverables = items.filter((i) => i.kind === "deliverable");
  const nested = items.filter((i) => i.kind === "feature" || i.kind === "constraint");
  const dates = items.filter((i) => i.kind === "date");
  const responsibilities = items.filter((i) => i.kind === "responsibility");
  const decisions = items
    .filter((i) => i.kind === "decision")
    .sort((a, b) => priorityIndex(a.id) - priorityIndex(b.id));
  const nestUnderDeliverable = deliverables.length === 1;

  return (
    <div className="space-y-5">
      <section>
        <h3 className="text-sm font-semibold text-slate-700">
          Deliverables ({deliverables.length})
        </h3>
        <div className="mt-2 space-y-2 border-l-2 border-slate-200 pl-3">
          {deliverables.map((i) => (
            <div key={i.id}>
              <TreeNode item={i} onAccept={onAccept} />
              {nestUnderDeliverable && nested.length > 0 && (
                <div className="mt-2 space-y-2 border-l-2 border-slate-200 pl-3">
                  {nested.map((n) => (
                    <TreeNode key={n.id} item={n} onAccept={onAccept} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {!nestUnderDeliverable && (
        <Group title="Features and constraints" items={nested} onAccept={onAccept} />
      )}
      <Group title="Dates" items={dates} onAccept={onAccept} />
      <Group title="Responsibilities" items={responsibilities} onAccept={onAccept} />
      <Group
        title="Open decisions"
        hint="What the client must still answer"
        items={decisions}
        onAccept={onAccept}
      />
    </div>
  );
}
