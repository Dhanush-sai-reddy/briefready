import { useState } from "react";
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
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const checklist = items.filter(
    (i) => (i.kind === "deliverable" || i.kind === "feature") && i.label === "confirmed",
  );

  return (
    <div className="space-y-5">
      <section>
        <h3 className="text-sm font-semibold text-slate-700">
          Deliverables checklist <span className="font-normal text-slate-400">- confirmed items only</span>
        </h3>
        {checklist.length === 0 ? (
          <p className="mt-1 text-xs text-slate-500">
            No confirmed deliverables yet - resolve the open items first.
          </p>
        ) : (
          <ul className="mt-2 space-y-1">
            {checklist.map((i) => (
              <li key={i.id}>
                <label className="flex items-start gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(checked[i.id])}
                    onChange={(e) => setChecked({ ...checked, [i.id]: e.target.checked })}
                    className="mt-1"
                  />
                  <span>
                    {i.title} <span className="text-xs text-slate-400">{i.detail}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="text-sm font-semibold text-slate-700">Brief fields</h3>
        <div className="mt-2 space-y-3">
          {items.map((i) => {
            const settled = i.label === "confirmed";
            const value = edits[i.id];
            return (
              <label key={i.id} className="block">
                <span className="text-xs font-medium text-slate-600">
                  {i.title} <span className="text-slate-400">({i.id})</span>{" "}
                  {!settled && (
                    <em className="rounded-[3px] bg-rose-50 px-1 text-[11px] not-italic text-rose-700">
                      To be confirmed
                    </em>
                  )}
                </span>
                <textarea
                  value={value ?? (settled ? i.detail : "")}
                  placeholder="To be confirmed"
                  onChange={(e) => onEdit(i.id, e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded-[3px] border border-slate-300 bg-white p-2 text-sm focus:border-slate-500 focus:outline-none"
                />
                {!settled && (
                  <span className="text-xs text-slate-500">
                    Why open: {i.reason}
                    {i.quote ? ` (quoted: "${i.quote.text}")` : ""}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </section>

      <div className="rounded-[3px] border border-slate-200 bg-slate-50 p-3">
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
