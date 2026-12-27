export interface TourStep {
  id: string;
  title: string;
  body: string;
  /** CSS selector for the real UI element to spotlight. */
  selector: string;
  /** Tab to switch the workspace to before measuring the target. */
  tab?: "tree" | "list" | "spec";
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: "request",
    title: "Paste the client message - or click a sample",
    body: "BriefReady reads one pasted request (chat exports are fine) entirely in your browser. Try the Bakery sample - it loads a real request with conflicts and gaps.",
    selector: '[data-tour="request"]',
  },
  {
    id: "checklist",
    title: "See what the client never said",
    body: "The checklist shows what was mentioned, vaguely mentioned, or never stated. Clauses that matched no item stay visible in the tray so nothing is silently dropped.",
    selector: '[data-tour="checklist"]',
  },
  {
    id: "tree",
    title: "Requirement tree with drawn edges",
    body: "Conflict edges are drawn in red on the right; depends-on edges are dashed on the left. Arrow keys move between nodes and Enter pins the quoted source span.",
    selector: '[data-tour="tree"]',
    tab: "tree",
  },
  {
    id: "questions",
    title: "A contradiction-aware question pack",
    body: "Unclear lines become chip questions. Value conflicts (dates, amounts, counts) name both values, and answering one re-ranks the remaining cards live.",
    selector: '[data-tour="questions"]',
    tab: "tree",
  },
  {
    id: "spec",
    title: "Spec lock rests on the decision ledger",
    body: "The brief is checked against a project spec. The lock is a SHA-256 digest over the values and the decision ledger, so it proves which client decisions it rests on.",
    selector: '[data-tour="spec"]',
    tab: "spec",
  },
  {
    id: "export",
    title: "Export the brief with its Decisions section",
    body: "Copy or download the Markdown brief: client answers, accepted assumptions, edits and unmatched clauses travel with it. The client answer link packs the questions into the URL - no server.",
    selector: '[data-tour="export"]',
    tab: "tree",
  },
];

export function isTourRequested(search: string): boolean {
  try {
    return new URLSearchParams(search).get("tour") === "1";
  } catch {
    return false;
  }
}
