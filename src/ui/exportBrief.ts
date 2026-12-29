import { computeStats } from "../engine/coverage";
import type { Brief, BriefItem } from "../engine/types";

/**
 * Client text is untrusted: escape HTML metacharacters in every interpolated
 * field so an exported brief can never smuggle live markup into a renderer
 * that passes raw HTML through (security suite s1, 23 Dec).
 */
function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export interface ExportLedgerOptions {
  specAssumptions?: { path: string; value: string; at?: string }[];
  edits?: Record<string, string>;
  /** Unmatched clause ids the user marked out of scope (P1-A2). */
  outOfScope?: string[];
}

export function briefToMarkdown(
  brief: Brief,
  items: BriefItem[],
  accepted: string[],
  options: ExportLedgerOptions = {},
): string {
  const lines: string[] = ["# Project brief", "", "## Original request", ""];
  lines.push(...brief.request.split("\n").map((l) => `> ${esc(l)}`), "");
  lines.push("## Items", "");
  for (const i of items) {
    const quote = i.quote ? ` (quote: "${esc(i.quote.text)}")` : "";
    lines.push(`- [${i.label}] **${esc(i.title)}** - ${esc(i.detail)}${quote}`);
  }
  lines.push("", "## Questions for the client", "");
  brief.questions.forEach((q, n) => lines.push(`${n + 1}. ${esc(q.text)}`));

  // P1-A2: clauses that matched no item are never silently dropped from the export.
  const unmatched = brief.unmatched ?? [];
  if (unmatched.length > 0) {
    const off = new Set(options.outOfScope ?? []);
    lines.push("", "## Clauses not captured", "");
    for (const c of unmatched) {
      lines.push(
        `- "${esc(c.text)}" [${c.start}-${c.end}] - ${off.has(c.id) ? "out of scope (marked by you)" : "open - review or mark out of scope"}`,
      );
    }
  }

  // R3 Imp 2: the decision ledger travels with the brief. Client answers,
  // accepted assumptions, spec assumptions and edits are decisions made on
  // the brief's behalf — exported so the client can see what was assumed.
  const ledger = brief.ledger ?? [];
  const specAssumptions = options.specAssumptions ?? [];
  const edits = Object.entries(options.edits ?? {});
  lines.push("", "## Decisions", "");
  if (ledger.length === 0 && accepted.length === 0 && specAssumptions.length === 0 && edits.length === 0) {
    lines.push("No decisions recorded yet - nothing assumed or answered.");
  } else {
    if (ledger.length > 0) {
      lines.push("### Client answers", "");
      for (const e of ledger) {
        const q = brief.questions.find((x) => x.id === e.questionId);
        const question = q ? `${esc(q.text)} (\`${esc(e.questionId)}\`)` : `\`${esc(e.questionId)}\``;
        const meta = [
          ...(e.at ? [`at ${esc(e.at)}`] : []),
          ...(e.itemIds.length > 0 ? [`confirms: ${e.itemIds.map(esc).join(", ")}`] : []),
        ];
        lines.push(
          `- ${question}: "${esc(e.option)}" - client reply "${esc(e.evidence.text)}"` +
            (meta.length > 0 ? ` (${meta.join("; ")})` : ""),
        );
      }
      lines.push("");
    }
    if (accepted.length > 0) {
      lines.push("### Accepted assumptions", "");
      for (const id of accepted) {
        const item = items.find((i) => i.id === id);
        lines.push(
          `- \`${esc(id)}\`${item ? ` ${esc(item.title)}` : ""} (assumed by you; not from client text)`,
        );
      }
      lines.push("");
    }
    if (specAssumptions.length > 0) {
      lines.push("### Spec assumptions", "");
      for (const a of specAssumptions) {
        lines.push(
          `- \`${esc(a.path)}\` = ${esc(a.value)} (assumed by you, not from client text${a.at ? `; at ${esc(a.at)}` : ""})`,
        );
      }
      lines.push("");
    }
    if (edits.length > 0) {
      lines.push("### Your edits", "");
      for (const [id, value] of edits) lines.push(`- \`${esc(id)}\`: ${esc(value)}`);
      lines.push("");
    }
  }

  lines.push("", `Brief completeness: ${computeStats(items).coverage}% - a draft, not a project success estimate.`);
  return lines.join("\n");
}

export function questionsToText(brief: Brief): string {
  return brief.questions.map((q, n) => `${n + 1}. ${esc(q.text)}`).join("\n");
}
