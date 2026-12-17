import type { Brief, BriefItem } from "../engine/types";

export function briefToMarkdown(brief: Brief, items: BriefItem[], accepted: string[]): string {
  const lines: string[] = ["# Project brief", "", "## Original request", ""];
  lines.push(...brief.request.split("\n").map((l) => `> ${l}`), "");
  lines.push("## Items", "");
  for (const i of items) {
    const quote = i.quote ? ` (quote: "${i.quote.text}")` : "";
    lines.push(`- [${i.label}] **${i.title}** - ${i.detail}${quote}`);
  }
  lines.push("", "## Questions for the client", "");
  brief.questions.forEach((q, n) => lines.push(`${n + 1}. ${q.text}`));
  if (accepted.length > 0) {
    lines.push("", "## Accepted assumptions (decision ledger)", "");
    for (const id of accepted) lines.push(`- ${id}`);
  }
  lines.push("", `Brief completeness: ${brief.stats.coverage}% - a draft, not a project success estimate.`);
  return lines.join("\n");
}

export function questionsToText(brief: Brief): string {
  return brief.questions.map((q, n) => `${n + 1}. ${q.text}`).join("\n");
}
