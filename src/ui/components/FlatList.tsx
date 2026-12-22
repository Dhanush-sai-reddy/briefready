import type { BriefItem } from "../../engine/types";
import { labelChip, labelText } from "./chips";

export function FlatList({ items }: { items: BriefItem[] }) {
  return (
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
          <th className="py-2 pr-3">Status</th>
          <th className="py-2 pr-3">Item</th>
          <th className="py-2 pr-3">Detail</th>
          <th className="py-2">Why</th>
        </tr>
      </thead>
      <tbody>
        {items.map((i) => (
          <tr key={i.id} className="border-b border-slate-100 align-top">
            <td className="py-2 pr-3">
              <span className={`rounded-[3px] border px-2 py-0.5 text-xs ${labelChip(i.label)}`}>
                {labelText(i.label)}
              </span>
            </td>
            <td className="py-2 pr-3 font-medium text-slate-800">{i.title}</td>
            <td className="py-2 pr-3 text-slate-600">{i.detail}</td>
            <td className="py-2 text-xs text-slate-500">{i.reason}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
