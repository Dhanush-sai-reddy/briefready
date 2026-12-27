import { useEffect, useReducer } from "react";
import type { Brief } from "../../engine/types";

export type Tab = "tree" | "list" | "spec";

export interface SpecAssumption {
  path: string;
  value: string;
  at: string;
}

export interface BriefState {
  request: string;
  brief: Brief | null;
  edits: Record<string, string>;
  accepted: string[];
  specAssumptions: SpecAssumption[];
  /** Unmatched clause ids the user marked out of scope (P1-A2). */
  outOfScope: string[];
  tab: Tab;
}

export type BriefAction =
  | { type: "request"; request: string }
  | { type: "analyzed"; brief: Brief }
  /** Store a brief that changed because the client answered a question. */
  | { type: "answer"; brief: Brief }
  | { type: "edit"; id: string; detail: string }
  | { type: "accept"; id: string }
  | { type: "assume"; path: string; value: string }
  | { type: "outOfScope"; id: string }
  | { type: "tab"; tab: Tab }
  | { type: "clear" };

const initialState: BriefState = {
  request: "",
  brief: null,
  edits: {},
  accepted: [],
  specAssumptions: [],
  outOfScope: [],
  tab: "tree",
};

const STORAGE_KEY = "briefready.v1";

export function briefReducer(state: BriefState, action: BriefAction): BriefState {
  switch (action.type) {
    case "request":
      return { ...state, request: action.request };
    case "analyzed":
      return {
        ...state,
        brief: action.brief,
        edits: {},
        accepted: [],
        specAssumptions: [],
        outOfScope: [],
      };
    case "answer":
      // Keep the request, edits, accepted assumptions and spec assumptions: only the
      // brief changes (labels flipped by the client's reply).
      return { ...state, brief: action.brief };
    case "edit":
      return { ...state, edits: { ...state.edits, [action.id]: action.detail } };
    case "accept":
      return state.accepted.includes(action.id)
        ? state
        : { ...state, accepted: [...state.accepted, action.id] };
    case "assume": {
      const existing = (state.specAssumptions ?? []).find((a) => a.path === action.path);
      if (existing) return state;
      return {
        ...state,
        specAssumptions: [
          ...(state.specAssumptions ?? []),
          { path: action.path, value: action.value, at: new Date().toISOString() },
        ],
      };
    }
    case "outOfScope":
      return (state.outOfScope ?? []).includes(action.id)
        ? { ...state, outOfScope: (state.outOfScope ?? []).filter((x) => x !== action.id) }
        : { ...state, outOfScope: [...(state.outOfScope ?? []), action.id] };
    case "tab":
      return { ...state, tab: action.tab };
    case "clear":
      return initialState;
  }
}

export function useBriefStore() {
  const [state, dispatch] = useReducer(briefReducer, initialState, (init) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return init;
      const parsed = JSON.parse(raw) as Partial<BriefState>;
      return {
        ...init,
        ...parsed,
        specAssumptions: parsed.specAssumptions ?? [],
        outOfScope: parsed.outOfScope ?? [],
      };
    } catch {
      return init;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage full or blocked: editing still works in memory
    }
  }, [state]);
  return { state, dispatch };
}
