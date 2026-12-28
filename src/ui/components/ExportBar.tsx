import { useState } from "react";

function copy(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  return Promise.reject(new Error("clipboard unavailable"));
}

export function ExportBar({
  markdown,
  questions,
  clientLink,
}: {
  markdown: string;
  questions: string;
  /** Zero-server #client= answer link for the client; omitted when no open questions. */
  clientLink?: string | null;
}) {
  const [msg, setMsg] = useState("");

  const doCopy = (text: string, what: string) =>
    copy(text).then(
      () => setMsg(`${what} copied`),
      () => setMsg("Clipboard unavailable - select the text manually"),
    );

  const download = () => {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "briefready-brief.md";
    a.click();
    URL.revokeObjectURL(url);
    setMsg("Downloaded briefready-brief.md");
  };

  return (
    <div className="action-bar flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => doCopy(markdown, "Brief")} className="rounded-[3px] bg-slate-800 px-3 py-1.5 text-sm text-white hover:bg-slate-700">
        Copy brief
      </button>
      <button type="button" onClick={() => doCopy(questions, "Questions")} className="rounded-[3px] bg-slate-800 px-3 py-1.5 text-sm text-white hover:bg-slate-700">
        Copy questions
      </button>
      <button type="button" onClick={download} className="rounded-[3px] border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
        Download .md
      </button>
      {clientLink && (
        <button
          type="button"
          onClick={() => doCopy(clientLink, "Client answer link")}
          title="Send this link to your client: they tap answers on their phone and copy back a reply you import below. The questions travel in the link itself - no server involved."
          className="rounded-[3px] border border-emerald-800 bg-white px-3 py-1.5 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
        >
          Copy client answer link
        </button>
      )}
      {msg && <span className="text-xs text-slate-600">{msg}</span>}
    </div>
  );
}
