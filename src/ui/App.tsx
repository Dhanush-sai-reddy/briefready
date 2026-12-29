import { useEffect, useMemo, useRef, useState } from "react";
import { analyze, answerQuestion, challengeLabel, runSelfAudit } from "../engine";
import type { ChallengeResult, SelfAuditResult } from "../engine/honesty";
import type { BriefItem, Question } from "../engine/types";
import {
  deriveInstance,
  detectType,
  validateSpec,
  type AcceptedEntry,
  type ProjectType,
} from "../engine/spec";
import { computeStats } from "../engine/coverage";
import { useBriefStore } from "./state/briefStore";
import { BriefTree } from "./components/BriefTree";
import { FlatList } from "./components/FlatList";
import { QuestionPack } from "./components/QuestionPack";
import { EditableBrief } from "./components/EditableBrief";
import { ExportBar } from "./components/ExportBar";
import { SpecPanel } from "./components/SpecPanel";
import { SourcePanel } from "./components/SourcePanel";
import { AnswerTranscript } from "./components/AnswerTranscript";
import { ClientView } from "./components/ClientView";
import { MentionedPanel } from "./components/MentionedPanel";
import { UnmatchedClauses } from "./components/UnmatchedClauses";
import { ImportReply } from "./components/ImportReply";
import { Tour } from "./components/Tour";
import { VerdictBox } from "./components/VerdictBox";
import { isTourRequested } from "./tour";
import { quoteVerdict } from "./verdict";
import { applyClientReply, decodeClientLink, encodeClientLink, parseClientReply } from "../engine/share";
import { answerTranscript, auditView, challengeView, openQuestions } from "./honestyUi";
import { briefToMarkdown, questionsToText } from "./exportBrief";

const SAMPLES = [
  {
    label: "Bakery website (real client request)",
    text: "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe. Also we already have a logo.",
  },
  { label: "Blog: yes then no", text: "We need a blog. Actually no blog for now." },
  {
    label: "Concrete request",
    text: "Landing page with 3 sections, deadline 2026-01-10, we provide copy.",
  },
];

/** Scroll a control into view, without motion when the OS asks for reduced motion. */
function reveal(el: HTMLElement | null, block: ScrollLogicalPosition = "center"): void {
  if (!el) return;
  const reduce =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block });
}

export default function App() {
  // Track the URL fragment so a #client= link opened in an already-open tab
  // (hash-only navigation, no reload) still switches to the client view.
  const [locHash, setLocHash] = useState(() =>
    typeof window !== "undefined" ? window.location.hash : "",
  );
  useEffect(() => {
    const onHash = () => setLocHash(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const { state, dispatch } = useBriefStore();
  const [highlighted, setHighlighted] = useState<string[]>([]);
  const [activeItem, setActiveItem] = useState<string>();
  const [specOverride, setSpecOverride] = useState<ProjectType | "auto">("auto");
  const [extraQuestions, setExtraQuestions] = useState<Question[]>([]);
  const [challenge, setChallenge] = useState<{ itemId: string; result: ChallengeResult } | null>(null);
  const [audit, setAudit] = useState<SelfAuditResult | null>(null);
  const [tourOpen, setTourOpen] = useState(
    () => typeof window !== "undefined" && isTourRequested(window.location.search),
  );
  const [tourSeen, setTourSeen] = useState(() => {
    try {
      return localStorage.getItem("briefready.tourSeen") === "1";
    } catch {
      return false;
    }
  });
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

  // Counts follow the visible labels (accepted assumptions and edits), not
  // the stored brief snapshot.
  const stats = useMemo(() => {
    if (!brief) return null;
    const base = computeStats(items);
    return brief.stats.piiMasked ? { ...base, piiMasked: brief.stats.piiMasked } : base;
  }, [brief, items]);

  const spec = useMemo(() => {
    if (!brief) return null;
    const detection = detectType(brief.request, brief.items);
    const acceptedEntries: AcceptedEntry[] = [
      ...state.accepted.map((id) => ({
        itemId: id,
        value: brief.items.find((i) => i.id === id)?.title ?? id,
      })),
      ...(state.specAssumptions ?? []).map((a) => ({ path: a.path, value: a.value, at: a.at })),
    ];
    const instance = deriveInstance(
      brief,
      acceptedEntries,
      state.edits,
      specOverride === "auto" ? undefined : specOverride,
    );
    const result = validateSpec(instance, brief.request, brief.ledger);
    return { detection, instance, result };
  }, [brief, state.accepted, state.specAssumptions, state.edits, specOverride]);

  const markdown = brief
    ? briefToMarkdown(brief, items, state.accepted, {
        specAssumptions: state.specAssumptions,
        edits: state.edits,
        outOfScope: state.outOfScope ?? [],
      })
    : "";
  const questionText = brief ? questionsToText(brief) : "";

  // Zero-server client answer link: questions ride in the URL fragment.
  const clientHash = brief ? encodeClientLink(brief) : null;
  const clientLink =
    clientHash && typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}${clientHash}`
      : null;

  /** Brief including spec-injected questions, so those can be answered too. */
  const liveBrief = useMemo(
    () => (brief ? { ...brief, questions: [...brief.questions, ...extraQuestions] } : null),
    [brief, extraQuestions],
  );

  /** A pasted client reply (from an answer link) flips matched labels via the Honesty Loop. */
  const importReply = (text: string): number => {
    if (!liveBrief) return 0;
    const matches = parseClientReply(liveBrief, text);
    if (matches.length === 0) return 0;
    const next = applyClientReply(liveBrief, text, new Date().toISOString());
    dispatch({ type: "answer", brief: next });
    setChallenge(null);
    setAudit(null);
    return matches.length;
  };

  /** The client (or judge) picked an answer chip: record it as a reply. */
  const answer = (questionId: string, option: string) => {
    if (!liveBrief) return;
    const next = answerQuestion(liveBrief, questionId, option, option, undefined, new Date().toISOString());
    dispatch({ type: "answer", brief: next });
    if (questionId.startsWith("spec.")) {
      setExtraQuestions((prev) => prev.filter((q) => q.id !== questionId));
    }
    setChallenge(null);
    setAudit(null);
  };

  /** What-if preview: does this label survive without its evidence? Brief never mutated. */
  const onChallenge = (id: string) => {
    if (!brief) return;
    const result = challengeLabel({ ...brief, items }, id);
    setChallenge(result ? { itemId: id, result } : null);
  };

  const runAudit = () => {
    if (brief) setAudit(runSelfAudit(brief));
  };

  const review = (request: string) => {
    setExtraQuestions([]);
    setChallenge(null);
    setAudit(null);
    dispatch({ type: "request", request });
    dispatch({ type: "analyzed", brief: analyze(request) });
  };

  const askSpec = (path: string, message: string, suggestion: string) => {
    const q: Question = {
      id: `spec.${path}`,
      text: `The brief spec needs ${path}${message ? ` (${message})` : ""}. Can you confirm: ${suggestion}?`,
      why: "Required by the brief spec.",
      options: [suggestion],
      priority: 0,
      unblocks: [],
      source: "missing",
    };
    setExtraQuestions((prev) => (prev.some((x) => x.id === q.id) ? prev : [...prev, q]));
  };

  // P1-A3: ?tour=1 opens the guided tour; with no brief yet, load the Bakery
  // sample so every tour step spotlights real product output.
  const autoTour = useRef(false);
  useEffect(() => {
    if (!tourOpen || autoTour.current) return;
    autoTour.current = true;
    if (!state.brief) review(SAMPLES[0].text);
  }, [tourOpen, state.brief]);

  const markTourSeen = () => {
    setTourSeen(true);
    try {
      localStorage.setItem("briefready.tourSeen", "1");
    } catch {
      // storage unavailable: hint just shows again next visit
    }
  };
  const openTour = () => {
    markTourSeen();
    setTourOpen(true);
  };
  const closeTour = () => {
    markTourSeen();
    setTourOpen(false);
  };

  // Client answer-link mode: #client= fragment renders the read-only client page.
  const clientPayload = decodeClientLink(locHash);
  if (clientPayload) return <ClientView payload={clientPayload} />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8">
      <header className="mb-6 border-b-2 border-stone-900 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl tracking-tight text-stone-900">BriefReady</h1>
            <p className="mt-1 text-base text-stone-700">
              Not a card list. A requirement tree where every line quotes your client.
            </p>
          </div>
          <button
            type="button"
            onClick={openTour}
            className="rounded-[3px] border border-sky-700 bg-white px-2.5 py-1 text-xs font-medium text-sky-900 hover:bg-sky-50"
          >
            Take the 60s tour
          </button>
        </div>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-stone-600">
          Tree with conflict edges · Why-receipt + decision ledger · Exact-offset quote verification
        </p>
        <p className="mt-1 text-xs text-stone-600">
          Runs entirely in your browser — a privacy choice: your client messages never leave this machine.
        </p>
      </header>

      {!tourSeen && !tourOpen && (
        <div
          data-tour-hint="true"
          className="mb-4 flex flex-wrap items-center gap-2 rounded-[3px] border border-sky-300 bg-sky-50 px-3 py-2 text-sm text-sky-900"
        >
          <span>First visit? Take the 60-second tour, or click a sample below.</span>
          <button
            type="button"
            onClick={openTour}
            className="rounded-[3px] bg-sky-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-sky-800"
          >
            Start tour
          </button>
          <button
            type="button"
            onClick={markTourSeen}
            className="ml-auto text-xs text-sky-700 underline hover:text-sky-900"
          >
            Dismiss
          </button>
        </div>
      )}

      <section className="mb-4" data-tour="request">
        <textarea
          value={state.request}
          onChange={(e) => dispatch({ type: "request", request: e.target.value })}
          rows={4}
          placeholder="Paste the client's message here..."
          className="w-full rounded-[3px] border border-slate-300 bg-white p-3 text-sm focus:border-slate-500 focus:outline-none"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => review(state.request)}
            className="rounded-[3px] bg-slate-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            Review request
          </button>
          <button
            type="button"
            onClick={() => {
              setExtraQuestions([]);
              dispatch({ type: "clear" });
            }}
            className="rounded-[3px] border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            Clear
          </button>
          <span className="text-sm font-medium text-stone-700">Try a sample:</span>
          {SAMPLES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => review(s.text)}
              className="rounded-[3px] border border-slate-300 px-2.5 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      {brief && items.length > 0 && (
        <div className="mb-3">
          <SourcePanel
            request={brief.request}
            items={items}
            activeId={activeItem}
            onSelect={(id) => {
              setActiveItem(id);
              reveal(document.getElementById(`node-${id}`));
            }}
          />
        </div>
      )}

      {brief?.message && (
        <p className="mb-4 rounded-[3px] border border-amber-300 bg-amber-50 p-2 text-sm text-amber-800">
          {brief.message}
        </p>
      )}

      {brief && stats && items.length > 0 && (
        <>
          <div className="mb-2 rounded-[3px] border border-stone-300 bg-white px-3 py-2 font-mono text-xs leading-relaxed text-stone-700">
            {items.length} items · {stats.quotesVerified} quotes verified at exact offsets ·{" "}
            {stats.quotesRejected} rejected · {stats.multipleMatchDemotions} ambiguous demoted ·{" "}
            {state.accepted.length} assumption{state.accepted.length === 1 ? "" : "s"} logged
            {(stats.piiMasked ?? 0) > 0 && (
              <> · {stats.piiMasked} private detail{stats.piiMasked === 1 ? "" : "s"} hidden on your device</>
            )}
          </div>
          <div className="coverage-bar mb-3" aria-hidden="true">
            <div
              className="coverage-fill"
              style={{ width: `${Math.max(0, Math.min(100, stats.coverage))}%` }}
            />
          </div>
          <VerdictBox verdict={quoteVerdict(items)} />
          <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="rounded-[3px] border border-emerald-700 bg-white px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-emerald-900">Confirmed {stats.confirmed}</span>
            <span className="rounded-[3px] border border-amber-700 bg-white px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-amber-900">Unclear {stats.unclear}</span>
            <span className="rounded-[3px] border border-rose-700 bg-white px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-rose-900">Missing {stats.missing}</span>
            <span className="font-mono text-[11px]">Brief completeness: {stats.coverage}%</span>
            {spec && (
              <span
                className={`rounded-[3px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${
                  spec.result.ok
                    ? "border-emerald-700 bg-white text-emerald-900"
                    : "border-rose-700 bg-white text-rose-900"
                }`}
              >
                {spec.result.ok ? "Spec valid" : `Spec: INVALID (${spec.result.errors.length} undefined)`}
              </span>
            )}
            <button
              type="button"
              onClick={runAudit}
              className="rounded-[3px] border border-slate-300 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
              title="Re-run every request-backed label without its quote and report what collapses"
            >
              Run self-audit
            </button>
            <div className="ml-auto flex gap-1">
              {(["tree", "list", "spec"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => dispatch({ type: "tab", tab: t })}
                  className={`rounded-[3px] px-2 py-1 capitalize ${state.tab === t ? "bg-slate-800 text-white" : "border border-slate-300"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {audit && (
            <div className="mb-3 rounded-[3px] border border-slate-200 bg-white p-3 text-xs text-slate-700">
              <p className="font-medium text-slate-900">{auditView(audit).headline}</p>
              <ul className="mt-1 space-y-0.5">
                {auditView(audit).entries.map((e) => (
                  <li key={e.itemId}>
                    {items.find((i) => i.id === e.itemId)?.title ?? e.itemId}: {e.verdict}
                    {e.quote ? ` (rested on "${e.quote}")` : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div data-tour="checklist">
            <MentionedPanel
              items={items}
              accepted={state.accepted}
              onSelect={(id) => {
                setActiveItem(id);
                reveal(document.getElementById(`node-${id}`));
              }}
            />

            {brief.unmatched && brief.unmatched.length > 0 && (
              <UnmatchedClauses
                clauses={brief.unmatched}
                outOfScope={state.outOfScope ?? []}
                onToggle={(id) => dispatch({ type: "outOfScope", id })}
              />
            )}
          </div>

          <div
            className="mb-6"
            data-tour={state.tab === "tree" ? "tree" : state.tab === "spec" ? "spec" : "list"}
          >
            {state.tab === "tree" && (
              <BriefTree
                items={items}
                onAccept={(id) => dispatch({ type: "accept", id })}
                highlighted={new Set(highlighted)}
                activeId={activeItem}
                onSelect={setActiveItem}
                challenge={challenge ? { itemId: challenge.itemId, view: challengeView(challenge.result) } : null}
                onChallenge={onChallenge}
                onRestore={() => setChallenge(null)}
              />
            )}
            {state.tab === "list" && <FlatList items={items} />}
            {state.tab === "spec" && spec && (
              <SpecPanel
                request={brief.request}
                detection={spec.detection}
                instance={spec.instance}
                result={spec.result}
                override={specOverride}
                onOverride={setSpecOverride}
                assumptions={state.specAssumptions ?? []}
                onAssume={(path, value) => dispatch({ type: "assume", path, value })}
                onAsk={askSpec}
                onEdit={() => reveal(document.getElementById("editable-brief"), "start")}
              />
            )}
          </div>

          <section className="mb-6" data-tour="questions">
            <h2 className="mb-2 font-serif text-2xl font-semibold tracking-tight text-stone-900">Questions for the client</h2>
            <QuestionPack
              questions={liveBrief ? openQuestions(liveBrief) : []}
              onHover={setHighlighted}
              onAnswer={answer}
            />
            {brief && <AnswerTranscript rows={answerTranscript(brief)} />}
            <ImportReply onImport={importReply} />
          </section>

          <section className="mb-6" id="editable-brief">
            <h2 className="mb-2 font-serif text-2xl font-semibold tracking-tight text-stone-900">Editable brief</h2>
            <EditableBrief
              items={items}
              edits={state.edits}
              accepted={state.accepted}
              onEdit={(id, detail) => dispatch({ type: "edit", id, detail })}
            />
          </section>

          <div data-tour="export" className="mb-2">
            <ExportBar markdown={markdown} questions={questionText} clientLink={clientLink} />
          </div>
        </>
      )}

      {tourOpen && (
        <Tour
          onClose={closeTour}
          onTab={(tab) => dispatch({ type: "tab", tab })}
          layoutKey={`${items.length}:${state.tab}`}
        />
      )}
    </div>
  );
}
