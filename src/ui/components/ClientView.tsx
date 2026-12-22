import { useState } from "react";
import { formatClientReply, type ClientLinkPayload } from "../../engine/share";

/**
 * Read-only client page reached via a #client= answer link. The client taps
 * options on their phone, copies the numbered reply, and sends it back —
 * the freelancer pastes it into "Import client reply" and labels flip
 * through answerQuestion with reply provenance. Nothing leaves the device:
 * the questions travelled in the URL fragment, answers never touch a server.
 */
export function ClientView({ payload }: { payload: ClientLinkPayload }) {
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const reply = formatClientReply(payload, picks);
  const answered = Object.keys(picks).length;

  const copyReply = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(reply).then(
        () => setMsg("Reply copied — paste it back to your developer."),
        () => setMsg("Copy did not work — press and hold the text below to copy it manually."),
      );
    } else {
      setMsg("Press and hold the text below to copy it manually.");
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <h1 className="text-xl font-bold text-slate-900">A few questions about your project</h1>
      <p className="mt-1 text-sm text-slate-600">
        Tap an answer for each question, then copy your reply at the bottom and send it back.
        No account needed. This link carries only the questions — your answers stay on your phone
        until you send them yourself.
      </p>
      <ol className="mt-4 space-y-3">
        {payload.qs.map((q, i) => (
          <li key={q.id} className="rounded-[3px] border border-slate-200 bg-white p-3">
            <p className="text-sm font-medium text-slate-800">
              {i + 1}. {q.text}
            </p>
            {q.why && <p className="mt-0.5 text-xs text-slate-500">Why: {q.why}</p>}
            {q.options.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {q.options.map((o) => (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={picks[q.id] === o}
                    onClick={() =>
                      setPicks((prev) => ({ ...prev, [q.id]: prev[q.id] === o ? "" : o }))
                    }
                    className={`min-h-11 rounded-[3px] border px-3 py-1 text-sm ${
                      picks[q.id] === o
                        ? "border-slate-800 bg-slate-800 text-white"
                        : "border-slate-300 bg-white text-slate-700"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-xs text-slate-400">Your developer will ask this one in chat.</p>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-4 rounded-[3px] border border-slate-200 bg-white p-3">
        <p className="text-sm font-medium text-slate-800">
          Your reply ({answered} of {payload.qs.length} answered)
        </p>
        <textarea
          readOnly
          value={reply}
          rows={Math.min(8, Math.max(2, reply.split("\n").length))}
          placeholder="Your tapped answers will appear here…"
          className="mt-2 w-full rounded-[3px] border border-slate-300 bg-slate-50 p-2 text-sm"
        />
        <button
          type="button"
          onClick={copyReply}
          disabled={reply.length === 0}
          className="mt-2 min-h-11 rounded-[3px] bg-slate-800 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-40"
        >
          Copy my reply
        </button>
        {msg && <span className="ml-2 text-xs text-slate-500">{msg}</span>}
        <p className="mt-2 text-xs text-slate-400">Built with BriefReady — no login, nothing stored.</p>
      </div>
    </div>
  );
}
