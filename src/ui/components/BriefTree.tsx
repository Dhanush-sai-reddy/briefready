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
  highlighted,
  activeId,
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

  return (
    <div className="space-y-5">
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
        <Group title="Features and constraints" items={nested} onAccept={onAccept} highlighted={highlighted} activeId={activeId} onSelect={onSelect} challenge={challenge} onChallenge={onChallenge} onRestore={onRestore} />
      )}
      <Group title="Dates" items={dates} onAccept={onAccept} highlighted={highlighted} activeId={activeId} onSelect={onSelect} challenge={challenge} onChallenge={onChallenge} onRestore={onRestore} />
      <Group title="Responsibilities" items={responsibilities} onAccept={onAccept} highlighted={highlighted} activeId={activeId} onSelect={onSelect} challenge={challenge} onChallenge={onChallenge} onRestore={onRestore} />
      <Group
        title="Open decisions"
        hint="What the client must still answer"
        items={decisions}
        onAccept={onAccept}
        highlighted={highlighted}
        activeId={activeId}
        onSelect={onSelect}
        challenge={challenge}
        onChallenge={onChallenge}
        onRestore={onRestore}
      />
    </div>
  );
}
