import { useState } from "react";
import { exportLock, type ProjectType, type SpecInstance, type SpecResult } from "../../engine/spec";
import type { SpecAssumption } from "../state/briefStore";

const TYPES: (ProjectType | "auto")[] = ["auto", "general", "website", "ecommerce", "web_app", "branding"];

function copy(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  return Promise.reject(new Error("clipboard unavailable"));
}

function download(name: string, text: string) {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const SOURCE_STYLE: Record<string, string> = {
  quote: "bg-emerald-100 text-emerald-800",
  reply: "bg-indigo-100 text-indigo-800",
  assumption: "bg-amber-100 text-amber-800",
  edit: "bg-sky-100 text-sky-800",
};

export function SpecPanel({
  request,
  detection,
  instance,
  result,
  override,
  onOverride,
  assumptions,
  onAssume,
  onAsk,
  onEdit,
}: {
  request: string;
  detection: { id: ProjectType; reasons: string[] };
  instance: SpecInstance;
  result: SpecResult;
  override: ProjectType | "auto";
  onOverride: (t: ProjectType | "auto") => void;
  assumptions: SpecAssumption[];
  onAssume: (path: string, value: string) => void;
  onAsk: (path: string, message: string, suggestion: string) => void;
  onEdit: () => void;
}) {
  const [msg, setMsg] = useState("");
  const lock = exportLock(result, request);
  const draft = JSON.stringify(
    {
      ok: result.ok,
      spec: result.specId,
      digest: result.digest,
      decisions: result.decisions,
      errors: result.errors,
      values: instance.values,
    },
    null,
    2,
  );
  const defined = Object.entries(instance.values).sort(([a], [b]) => a.localeCompare(b));

  const doCopy = (text: string, what: string) =>
    copy(text).then(
      () => setMsg(`${what} copied`),
      () => setMsg("Clipboard unavailable"),
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span
          className={`rounded-[3px] px-2.5 py-1 text-xs font-semibold ${
            result.ok ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
          }`}
        >
          {result.ok ? "Spec valid" : `Spec: INVALID (${result.errors.length} undefined)`}
        </span>
        <span className="text-xs text-slate-600">
          Detected: <b>{detection.id}</b>
          {detection.reasons.length > 0 ? ` (from: ${detection.reasons.join(", ")})` : " (no strong signal)"}
        </span>
        <label className="ml-auto text-xs text-slate-600">
          Type override{" "}
          <select
            value={override}
            onChange={(e) => onOverride(e.target.value as ProjectType | "auto")}
            className="rounded-[3px] border border-slate-300 bg-white px-1.5 py-0.5 text-xs"
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section>
        <h3 className="text-sm font-semibold text-slate-700">Undefined required paths</h3>
        {result.errors.length === 0 ? (
          <p className="mt-1 text-sm text-emerald-700">Nothing undefined - the brief satisfies this spec.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {result.errors.map((e) => (
              <li key={e.path} className="rounded-[3px] border border-rose-200 bg-white p-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-rose-700">x {e.path}</span>
                  <span className="text-xs text-slate-600">{e.message}</span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {e.suggestion && (
                    <button
                      type="button"
                      onClick={() => onAssume(e.path, e.suggestion!)}
                      className="rounded-[3px] border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs text-amber-800 hover:bg-amber-100"
                    >
                      Accept assumption: {e.suggestion}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onAsk(e.path, e.message, e.suggestion ?? "a concrete value")}
                    className="rounded-[3px] border border-slate-300 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
                  >
                    Ask client
                  </button>
                  <button
                    type="button"
                    onClick={onEdit}
                    className="rounded-[3px] border border-slate-300 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
                  >
                    Edit
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="text-sm font-semibold text-slate-700">
          Defined paths ({defined.length})
        </h3>
        <ul className="mt-2 space-y-1 text-xs">
          {defined.map(([path, v]) => (
            <li key={path} className="flex flex-wrap items-center gap-2 rounded-[3px] border border-slate-200 bg-white px-2 py-1">
              <span className="text-emerald-700">✓</span>
              <span className="font-mono text-slate-700">{path}</span>
              <span className="text-slate-600">= {v.value}</span>
              <span className={`rounded-[3px] px-1.5 py-0.5 text-[10px] uppercase ${SOURCE_STYLE[v.source] ?? "bg-slate-100"}`}>
                {v.source}
              </span>
              {v.quote && (
                <span className="text-slate-600">
                  chars {v.quote.start}-{v.quote.end}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-slate-700">Assumption ledger ({assumptions.length})</h3>
        {assumptions.length === 0 ? (
          <p className="mt-1 text-xs text-slate-600">No assumptions accepted.</p>
        ) : (
          <ul className="mt-1 space-y-1 text-xs text-slate-600">
            {assumptions.map((a) => (
              <li key={a.path} className="rounded-[3px] border border-slate-200 bg-white px-2 py-1">
                <span className="font-mono">{a.path}</span> = {a.value}{" "}
                <span className="text-slate-600">
                  (assumption, not from client text, {new Date(a.at).toLocaleString()})
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!lock}
          onClick={() => lock && doCopy(lock, "Lock")}
          className="rounded-[3px] bg-slate-800 px-3 py-1.5 text-sm text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Copy lock
        </button>
        <button
          type="button"
          disabled={!lock}
          onClick={() => lock && download("brief.lock.json", lock)}
          className="rounded-[3px] border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Download brief.lock.json
        </button>
        <button
          type="button"
          onClick={() => download("brief.draft.json", draft)}
          className="rounded-[3px] border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
        >
          Download draft (never locked)
        </button>
        {!lock && <span className="text-xs text-rose-600">Lock export needs a valid spec.</span>}
        {msg && <span className="text-xs text-slate-600">{msg}</span>}
      </div>
    </div>
  );
}
