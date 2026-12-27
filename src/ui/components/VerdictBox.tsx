import type { QuoteVerdict } from "../verdict";

/** P1-A6: "ready to quote?" in one plain-language line plus the open items. */
export function VerdictBox({ verdict }: { verdict: QuoteVerdict }) {
  if (verdict.ready) {
    return (
      <div
        data-verdict="ready"
        className="mb-3 rounded-[3px] border border-emerald-700 bg-emerald-50 px-3 py-2 text-sm text-emerald-950"
      >
        <span className="font-semibold">Ready to quote</span> - every price-changing decision is
        confirmed.
      </div>
    );
  }
  return (
    <div
      data-verdict="open"
      className="mb-3 rounded-[3px] border border-amber-700 bg-amber-50 px-3 py-2 text-sm text-amber-950"
    >
      <span className="font-semibold">Not ready to quote yet</span> - still open:{" "}
      {verdict.openLabels.join(", ")}. Resolve them (or answer the cards) before sending a price.
    </div>
  );
}
