import { useEffect, useReducer } from "react";
import type { Brief } from "../../engine/types";

export type Tab = "tree" | "list";

export interface BriefState {
  request: string;
  brief: Brief | null;
  edits: Record<string, string>;
  accepted: string[];
  tab: Tab;
}

export type BriefAction =
  | { type: "request"; request: string }
  | { type: "analyzed"; brief: Brief }
  | { type: "edit"; id: string; detail: string }
  | { type: "accept"; id: string }
  | { type: "tab"; tab: Tab }
  | { type: "clear" };

const initialState: BriefState = {
  request: "",
  brief: null,
  edits: {},
  accepted: [],
  tab: "tree",
};

const STORAGE_KEY = "briefready.v1";

export function briefReducer(state: BriefState, action: BriefAction): BriefState {
  switch (action.type) {
    case "request":
      return { ...state, request: action.request };
    case "analyzed":
      return { ...state, brief: action.brief, edits: {}, accepted: [] };
    case "edit":
      return { ...state, edits: { ...state.edits, [action.id]: action.detail } };
    case "accept":
      return state.accepted.includes(action.id)
        ? state
        : { ...state, accepted: [...state.accepted, action.id] };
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
      return raw ? { ...init, ...(JSON.parse(raw) as Partial<BriefState>) } : init;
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
