import type { UnmatchedClause } from "../../engine/types";

/**
 * P1-A2: clauses that matched no item stay visible so nothing is silently
 * dropped. The user can mark a clause out of scope (or restore it); the
 * export carries the same list and status.
 */
export function UnmatchedClauses({
  clauses,
  outOfScope,
  onToggle,
}: {
  clauses: UnmatchedClause[];
  outOfScope: string[];
  onToggle: (id: string) => void;
}) {
  if (clauses.length === 0) return null;
  const off = new Set(outOfScope);
  const open = clauses.filter((c) => !off.has(c.id)).length;
  return (
    <section
      className="mb-3 rounded-[3px] border border-stone-300 bg-white p-3"
      aria-label="Clauses not captured as items"
    >
      <h2 className="text-sm font-semibold text-stone-900">
        Not captured as items ({open} open of {clauses.length})
      </h2>
      <p className="mt-1 text-xs text-stone-500">
        These clauses matched no item and no vague term. Nothing is silently dropped - mark each out of
        scope or edit the request.
      </p>
      <ul className="mt-2 divide-y divide-stone-200">
        {clauses.map((c) => {
          const isOff = off.has(c.id);
          return (
            <li key={c.id} className="flex flex-wrap items-center gap-2 py-1.5 text-sm">
              <span
                className={
                  isOff
                    ? "line-through text-stone-400"
                    : "text-stone-800"
                }
              >
                &ldquo;{c.text}&rdquo;
              </span>
              <span className="font-mono text-[11px] text-stone-400">
                [{c.start}-{c.end}]
              </span>
              <button
                type="button"
                onClick={() => onToggle(c.id)}
                aria-pressed={isOff}
                className="ml-auto rounded-[3px] border border-slate-300 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
              >
                {isOff ? "Restore clause" : "Mark out of scope"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
