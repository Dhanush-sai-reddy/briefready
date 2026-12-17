import type { BriefItem } from "../../engine/types";

export function EditableBrief({
  items,
  edits,
  accepted,
  onEdit,
}: {
  items: BriefItem[];
  edits: Record<string, string>;
  accepted: string[];
  onEdit: (id: string, detail: string) => void;
}) {
  return (
    <div className="space-y-3">
      {items.map((i) => (
        <label key={i.id} className="block">
          <span className="text-xs font-medium text-slate-600">
            {i.title} <span className="text-slate-400">({i.id})</span>
          </span>
          <textarea
            value={edits[i.id] ?? i.detail}
            onChange={(e) => onEdit(i.id, e.target.value)}
            rows={2}
            className="mt-1 w-full rounded border border-slate-300 bg-white p-2 text-sm focus:border-slate-500 focus:outline-none"
          />
        </label>
      ))}

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <h4 className="text-sm font-semibold text-slate-700">Decision ledger</h4>
        {accepted.length === 0 ? (
          <p className="mt-1 text-xs text-slate-500">
            No assumptions accepted. Accepting one re-labels it as confirmed and records it here.
          </p>
        ) : (
          <ul className="mt-1 list-disc pl-5 text-xs text-slate-600">
            {accepted.map((id) => (
              <li key={id}>{id}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
