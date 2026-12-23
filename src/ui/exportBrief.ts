import type { Brief, BriefItem } from "../engine/types";

/**
 * Client text is untrusted: escape HTML metacharacters in every interpolated
 * field so an exported brief can never smuggle live markup into a renderer
 * that passes raw HTML through (security suite s1, 23 Dec).
 */
function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function briefToMarkdown(brief: Brief, items: BriefItem[], accepted: string[]): string {
  const lines: string[] = ["# Project brief", "", "## Original request", ""];
  lines.push(...brief.request.split("\n").map((l) => `> ${esc(l)}`), "");
  lines.push("## Items", "");
  for (const i of items) {
    const quote = i.quote ? ` (quote: "${esc(i.quote.text)}")` : "";
    lines.push(`- [${i.label}] **${esc(i.title)}** - ${esc(i.detail)}${quote}`);
  }
  lines.push("", "## Questions for the client", "");
  brief.questions.forEach((q, n) => lines.push(`${n + 1}. ${esc(q.text)}`));
  if (accepted.length > 0) {
    lines.push("", "## Accepted assumptions (decision ledger)", "");
    for (const id of accepted) lines.push(`- ${id}`);
  }
  lines.push("", `Brief completeness: ${brief.stats.coverage}% - a draft, not a project success estimate.`);
  return lines.join("\n");
}

export function questionsToText(brief: Brief): string {
  return brief.questions.map((q, n) => `${n + 1}. ${esc(q.text)}`).join("\n");
}
