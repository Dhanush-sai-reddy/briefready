import { useState } from "react";

/** Paste a client's numbered reply (from a #client= answer link). */
export function ImportReply({ onImport }: { onImport: (text: string) => number }) {
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <div className="mt-3 rounded-[3px] border border-slate-200 bg-white p-3">
      <p className="text-sm font-medium text-slate-800">Import a client reply</p>
      <p className="mt-0.5 text-xs text-slate-500">
        Paste the numbered reply your client copied from their answer link. Matching options
        flip their labels to Confirmed with "From client reply" provenance — free text never maps.
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder={"1. Fixed price\n2. Client provides content\n…"}
        className="mt-2 w-full rounded-[3px] border border-slate-300 p-2 text-sm focus:border-slate-500 focus:outline-none"
      />
      <button
        type="button"
        disabled={text.trim().length === 0}
        onClick={() => {
          const n = onImport(text);
          setMsg(
            n > 0
              ? `Applied ${n} answer${n === 1 ? "" : "s"} — affected labels now read Confirmed (from client reply).`
              : "No option in that text matched an open question - nothing changed.",
          );
          if (n > 0) setText("");
        }}
        className="mt-2 rounded-[3px] border border-stone-900 bg-white px-3 py-1.5 text-sm font-medium text-stone-900 hover:bg-stone-100 disabled:opacity-40"
      >
        Import reply
      </button>
      {msg && <span className="ml-2 text-xs text-slate-500">{msg}</span>}
    </div>
  );
}
