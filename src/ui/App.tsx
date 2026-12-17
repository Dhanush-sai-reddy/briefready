import { useMemo } from "react";
import { analyze } from "../engine";
import type { BriefItem } from "../engine/types";
import { useBriefStore } from "./state/briefStore";
import { BriefTree } from "./components/BriefTree";
import { FlatList } from "./components/FlatList";
import { QuestionPack } from "./components/QuestionPack";
import { EditableBrief } from "./components/EditableBrief";
import { ExportBar } from "./components/ExportBar";
import { briefToMarkdown, questionsToText } from "./exportBrief";

const SAMPLES = [
  { label: "Vague request", text: "Build a modern website quickly." },
  { label: "Concrete request", text: "Landing page with 3 sections, deadline 2026-01-10, we provide copy." },
  { label: "Contradiction", text: "We need a blog. Actually no blog for now." },
];

export default function App() {
  const { state, dispatch } = useBriefStore();
  const brief = state.brief;

  const items = useMemo<BriefItem[]>(() => {
    if (!brief) return [];
    return brief.items.map((i) => {
      const accepted = state.accepted.includes(i.id);
      return {
        ...i,
        label: accepted ? "confirmed" : i.label,
        detail: state.edits[i.id] ?? i.detail,
        reason: accepted
          ? "Assumption accepted by you and recorded in the decision ledger."
          : i.reason,
      };
    });
  }, [brief, state.accepted, state.edits]);

  const markdown = brief ? briefToMarkdown(brief, items, state.accepted) : "";
  const questionText = brief ? questionsToText(brief) : "";

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">BriefReady</h1>
        <p className="text-sm text-slate-500">
          Paste one project request. Get an editable brief that separates what is confirmed from what is not.
        </p>
        <ul className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
          <li className="rounded-full border border-slate-300 bg-white px-2 py-0.5">Requirement graph</li>
          <li className="rounded-full border border-slate-300 bg-white px-2 py-0.5">Why-receipts + decision ledger</li>
          <li className="rounded-full border border-slate-300 bg-white px-2 py-0.5">Contradiction-aware questions</li>
        </ul>
        <p className="mt-2 text-xs text-slate-400">
          Runs entirely in your browser - a privacy choice: your client messages never leave this machine.
        </p>
      </header>

      <section className="mb-4">
        <textarea
          value={state.request}
          onChange={(e) => dispatch({ type: "request", request: e.target.value })}
          rows={4}
          placeholder="Paste the client's message here..."
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm focus:border-slate-500 focus:outline-none"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: "analyzed", brief: analyze(state.request) })}
            className="rounded bg-slate-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            Review request
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: "clear" })}
            className="rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            Clear
          </button>
          <span className="text-xs text-slate-400">Try a sample:</span>
          {SAMPLES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                dispatch({ type: "request", request: s.text });
                dispatch({ type: "analyzed", brief: analyze(s.text) });
              }}
              className="rounded-full border border-slate-300 px-2.5 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      {brief?.message && (
        <p className="mb-4 rounded border border-amber-300 bg-amber-50 p-2 text-sm text-amber-800">
          {brief.message}
        </p>
      )}

      {brief && items.length > 0 && (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-800">Confirmed {brief.stats.confirmed}</span>
            <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800">Unclear {brief.stats.unclear}</span>
            <span className="rounded bg-rose-100 px-2 py-0.5 text-rose-800">Missing {brief.stats.missing}</span>
            <span>Brief completeness: {brief.stats.coverage}%</span>
            <div className="ml-auto flex gap-1">
              <button
                type="button"
                onClick={() => dispatch({ type: "tab", tab: "tree" })}
                className={`rounded px-2 py-1 ${state.tab === "tree" ? "bg-slate-800 text-white" : "border border-slate-300"}`}
              >
                Tree
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: "tab", tab: "list" })}
                className={`rounded px-2 py-1 ${state.tab === "list" ? "bg-slate-800 text-white" : "border border-slate-300"}`}
              >
                List
              </button>
            </div>
          </div>

          <div className="mb-6">
            {state.tab === "tree" ? (
              <BriefTree items={items} onAccept={(id) => dispatch({ type: "accept", id })} />
            ) : (
              <FlatList items={items} />
            )}
          </div>

          <section className="mb-6">
            <h2 className="mb-2 text-lg font-semibold text-slate-800">Questions for the client</h2>
            <QuestionPack questions={brief.questions} />
          </section>

          <section className="mb-6">
            <h2 className="mb-2 text-lg font-semibold text-slate-800">Editable brief</h2>
            <EditableBrief
              items={items}
              edits={state.edits}
              accepted={state.accepted}
              onEdit={(id, detail) => dispatch({ type: "edit", id, detail })}
            />
          </section>

          <ExportBar markdown={markdown} questions={questionText} />
        </>
      )}
    </div>
  );
}
