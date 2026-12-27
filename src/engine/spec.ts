import sharedJson from "../../specs/shared.json";
import websiteJson from "../../specs/website.json";
import ecommerceJson from "../../specs/ecommerce.json";
import webAppJson from "../../specs/web_app.json";
import brandingJson from "../../specs/branding.json";
import { foldText } from "./normalize";
import { sha256 } from "./sha256";
import type { Brief, BriefItem, Evidence, LedgerEntry } from "./types";

export type ProjectType = "website" | "ecommerce" | "web_app" | "branding" | "general";
export type Provenance = "quote" | "reply" | "assumption" | "edit";
export type Accepts = "text" | "date" | "amount" | "count" | "enum";

export interface SpecField {
  path: string;
  required: boolean;
  cardinality: "one" | "one+" | "zero+";
  accepts: Accepts[];
  literals?: string[];
  why: string;
}

export interface SpecFile {
  id: string;
  label: string;
  trigger: string[];
  rejectLiterals?: string[];
  fields: SpecField[];
}

export interface SpecValue {
  value: string;
  source: Provenance;
  itemId?: string;
  quote?: Evidence;
}

export interface SpecInstance {
  type: ProjectType;
  values: Record<string, SpecValue>;
}

export interface AcceptedEntry {
  itemId?: string;
  path?: string;
  value: string;
  at?: string;
}

export interface SpecError {
  path: string;
  message: string;
  itemId?: string;
  suggestion?: string;
}

/** One decision from the brief ledger, carried into the spec lock. */
export interface SpecDecision {
  questionId: string;
  option: string;
  quote: string;
  at?: string;
}

export interface SpecResult {
  ok: boolean;
  specId: ProjectType;
  errors: SpecError[];
  digest: string;
  defined: number;
  required: number;
  /** Client answers the lock rests on (R3 Imp 2). */
  decisions: SpecDecision[];
}

const SHARED = sharedJson as SpecFile;
const OVERLAYS: Record<Exclude<ProjectType, "general">, SpecFile> = {
  website: websiteJson as SpecFile,
  ecommerce: ecommerceJson as SpecFile,
  web_app: webAppJson as SpecFile,
  branding: brandingJson as SpecFile,
};
const ALL_FILES: SpecFile[] = [SHARED, ...Object.values(OVERLAYS)];

export const REJECT_LITERALS = new Set(
  (SHARED.rejectLiterals ?? []).map((v) => normaliseLiteral(v)),
);

function normaliseLiteral(v: string): string {
  return foldText(v).trim().toLowerCase();
}

function pathRegex(path: string): RegExp {
  const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\\[\\\]/g, "\\[\\d+\\]");
  return new RegExp(`^${escaped}$`);
}

// Load-time validation: unique paths, known path syntax, non-empty accepts.
{
  const seen = new Set<string>();
  for (const file of ALL_FILES) {
    for (const field of file.fields) {
      if (seen.has(field.path)) throw new Error(`spec: duplicate path ${field.path}`);
      seen.add(field.path);
      if (!/^[A-Za-z][A-Za-z0-9_]*(\[\])?(\.[A-Za-z][A-Za-z0-9_]*(\[\])?)*$/.test(field.path)) {
        throw new Error(`spec: bad path ${field.path}`);
      }
      if (field.accepts.length === 0) throw new Error(`spec: no accepts for ${field.path}`);
    }
  }
}

export function specFilesFor(type: ProjectType): SpecField[] {
  const fields = [...SHARED.fields];
  if (type === "website" || type === "ecommerce") fields.push(...OVERLAYS.website.fields);
  if (type !== "general" && type !== "website") fields.push(...OVERLAYS[type].fields);
  return fields;
}

export function detectType(
  request: string,
  items: BriefItem[],
): { id: ProjectType; reasons: string[] } {
  const text = foldText(request).toLowerCase();
  const ids = items.map((i) => i.id);
  const scores: Record<ProjectType, number> = { website: 0, ecommerce: 0, web_app: 0, branding: 0, general: 0 };
  const reasons: Record<ProjectType, string[]> = { website: [], ecommerce: [], web_app: [], branding: [], general: [] };

  const hit = (type: ProjectType, score: number, reason: string) => {
    scores[type] += score;
    reasons[type].push(reason);
  };

  for (const t of OVERLAYS.ecommerce.trigger) if (text.includes(t)) hit("ecommerce", 3, `"${t}"`);
  for (const id of ids.filter((i) => /^feature\.(ordering|checkout|payment)/.test(i))) hit("ecommerce", 3, id);
  for (const t of OVERLAYS.website.trigger) if (text.includes(t)) hit("website", 1, `"${t}"`);
  for (const t of OVERLAYS.web_app.trigger) if (text.includes(t)) hit("web_app", 2, `"${t}"`);
  for (const id of ids.filter((i) => i === "feature.login" || i === "feature.roles")) hit("web_app", 2, id);
  for (const t of OVERLAYS.branding.trigger) if (text.includes(t)) hit("branding", 2, `"${t}"`);

  const order: ProjectType[] = ["ecommerce", "web_app", "branding", "website"];
  let best: ProjectType = "general";
  for (const type of order) {
    if (scores[type] > 0 && (best === "general" || scores[type] > scores[best])) best = type;
  }
  return { id: best, reasons: reasons[best] };
}

const ITEM_SUGGESTIONS: Record<string, string> = {
  "project.goal": "deliver a working website",
  "deliverables[]": "website",
  "deliverables[].name": "website",
  "deliverables[].features[]": "contact form",
  "deadline.value": "within 4 weeks",
  "deadline.kind": "target",
  "budget.value": "$2,000",
  "budget.model": "fixed",
  "acceptance[]": "client signs off on the delivered pages",
  "pages[]": "5 pages",
  contentOwner: "client provides content",
  "payment.provider": "Stripe",
  "users.auth": "email login",
  dataSource: "REST API",
  "formats[]": "SVG and PNG",
};

function suggestionFor(path: string): string {
  return ITEM_SUGGESTIONS[path] ?? "client to confirm";
}

export function deriveInstance(
  brief: Brief,
  accepted: AcceptedEntry[],
  edits: Record<string, string>,
  typeOverride?: ProjectType,
): SpecInstance {
  const type = typeOverride ?? detectType(brief.request, brief.items).id;
  const values: Record<string, SpecValue> = {};
  const itemPaths = new Map<string, string[]>();

  const put = (path: string, value: string, source: Provenance, item?: BriefItem) => {
    if (!value || value.trim().length === 0) return;
    // A reply value rests on the reply buffer, never on a request quote.
    values[path] = {
      value,
      source,
      itemId: item?.id,
      quote: source === "reply" ? undefined : item?.quote,
    };
    if (item) {
      const list = itemPaths.get(item.id) ?? [];
      if (!list.includes(path)) list.push(path);
      itemPaths.set(item.id, list);
    }
  };

  const sourceFor = (item: BriefItem): Provenance | null => {
    if (item.label === "confirmed") return item.provenance?.source === "reply" ? "reply" : "quote";
    if (accepted.some((a) => a.itemId === item.id)) return "assumption";
    if (edits[item.id]) return "edit";
    return null;
  };
  const valueFor = (item: BriefItem): string => {
    if (edits[item.id] !== undefined) return edits[item.id];
    const assumed = accepted.find((a) => a.itemId === item.id)?.value;
    if (assumed !== undefined) return assumed;
    if (item.provenance?.source === "reply") {
      // A contradiction answer keeps one of the quoted statements: the value
      // is that statement, not the chip text ("Keep the second statement").
      if (/^reply:q\.conflict/.test(item.provenance.replyId ?? "") && item.quote) {
        return item.quote.text;
      }
      return item.provenance.evidence?.text ?? item.quote?.text ?? item.title;
    }
    return item.quote?.text ?? item.title;
  };

  put("project.type", type, typeOverride ? "edit" : "quote");

  const text = brief.request;
  const deliverables = brief.items.filter((i) => i.kind === "deliverable");
  const features = brief.items.filter((i) => i.kind === "feature" || i.kind === "constraint");

  deliverables.forEach((d, idx) => {
    const src = sourceFor(d);
    const base = `deliverables[${idx}]`;
    if (src) {
      put(base, valueFor(d), src, d);
      put(`${base}.name`, valueFor(d), src, d);
    }
    features.forEach((f, j) => {
      const fsrc = sourceFor(f);
      if (fsrc) put(`${base}.features[${j}]`, valueFor(f), fsrc, f);
    });
  });

  const firstDeliverable = deliverables.find((d) => d.label === "confirmed");
  if (firstDeliverable) {
    const goalSource = sourceFor(firstDeliverable) ?? "quote";
    put("project.goal", firstDeliverable.title, goalSource, firstDeliverable);
  }

  // Value conflicts keep both statements (`base` + `-alt`): prefer whichever
  // one the client confirmed, in either slot.
  const pickConfirmed = (...ids: string[]): BriefItem | undefined => {
    for (const id of ids) {
      const hit = brief.items.find((i) => i.id === id && i.label === "confirmed");
      if (hit) return hit;
    }
    for (const id of ids) {
      const hit = brief.items.find((i) => i.id === id);
      if (hit) return hit;
    }
    return undefined;
  };

  const date =
    pickConfirmed("date.deadline", "date.deadline-alt") ??
    brief.items.find((i) => i.id === "decision.deadline");
  if (date) {
    const src = sourceFor(date);
    if (src) {
      put("deadline", valueFor(date), src, date);
      put("deadline.value", valueFor(date), src, date);
    }
    const replyKind =
      date.provenance?.source === "reply" && date.provenance.evidence
        ? date.provenance.evidence.text.match(/\b(fixed|target|flexible)\b/i)
        : null;
    const requestKind = text.match(/\b(fixed|target|flexible)\b/i);
    const kind = requestKind ?? replyKind;
    if (kind) put("deadline.kind", kind[1].toLowerCase(), requestKind ? "quote" : "reply");
  }

  const budget =
    pickConfirmed("constraint.budget", "constraint.budget-alt") ??
    brief.items.find((i) => i.id === "decision.budget");
  if (budget) {
    const src = sourceFor(budget);
    if (src) {
      put("budget", budget.title, src, budget);
      put("budget.value", valueFor(budget), src, budget);
    }
    const replyModel =
      budget.provenance?.source === "reply" && budget.provenance.evidence
        ? budget.provenance.evidence.text.match(/\b(hourly|fixed|open|flexible)\b/i)
        : null;
    const requestModel = text.match(/\b(hourly|fixed|open|flexible)\b/i);
    const model = requestModel ?? replyModel;
    if (model) put("budget.model", model[1].toLowerCase(), requestModel ? "quote" : "reply");
  }

  const acceptance = brief.items.find((i) => i.id === "decision.acceptance");
  if (acceptance && sourceFor(acceptance)) {
    put("acceptance[0]", valueFor(acceptance), sourceFor(acceptance)!, acceptance);
  }

  const pages =
    pickConfirmed("feature.pages", "feature.pages-alt", "feature.sections", "feature.sections-alt", "feature.screens", "feature.screens-alt") ??
    brief.items.find((i) => i.id === "decision.pages");
  if (pages && sourceFor(pages)) put("pages[0]", valueFor(pages), sourceFor(pages)!, pages);

  const owner = brief.items.find(
    (i) => i.kind === "responsibility" || i.id === "decision.content-owner",
  );
  if (owner && sourceFor(owner)) put("contentOwner", valueFor(owner), sourceFor(owner)!, owner);

  const payment = brief.items.find((i) => i.id === "decision.payment");
  if (payment && sourceFor(payment)) put("payment.provider", valueFor(payment), sourceFor(payment)!, payment);

  const login = brief.items.find((i) => i.id === "feature.login");
  if (login && sourceFor(login)) put("users.auth", valueFor(login), sourceFor(login)!, login);

  const tech = brief.items.find((i) => i.id === "decision.tech");
  if (tech && sourceFor(tech) && /\b(api|rest)\b/i.test(tech.quote?.text ?? tech.title)) {
    put("dataSource", tech.quote?.text ?? tech.title, sourceFor(tech)!, tech);
  }

  // Explicit assumptions accepted from the spec panel (path-keyed).
  for (const a of accepted) {
    if (!a.path) continue;
    values[a.path] = { value: a.value, source: "assumption", itemId: a.itemId };
  }

  // Manual edits on an item apply to every path that item defines.
  for (const [itemId, value] of Object.entries(edits)) {
    for (const path of itemPaths.get(itemId) ?? []) {
      values[path] = { ...values[path], value, source: "edit" };
    }
  }

  // Any leftover accepted item without a path fills what it defined.
  for (const a of accepted) {
    if (a.path || !a.itemId) continue;
    for (const path of itemPaths.get(a.itemId) ?? []) {
      if (!values[path] || values[path].source !== "quote") {
        values[path] = { ...values[path], value: a.value, source: "assumption" };
      }
    }
  }

  return { type, values };
}

function checkValue(v: SpecValue, field: SpecField): string | null {
  const norm = normaliseLiteral(v.value);
  const literals = (field.literals ?? []).map(normaliseLiteral);
  if (REJECT_LITERALS.has(norm) && !literals.includes(norm)) {
    return `"${v.value}" is a placeholder, not a decision`;
  }
  if (field.accepts.includes("enum")) {
    if (!literals.includes(norm)) return `must be one of: ${(field.literals ?? []).join(", ")}`;
    return null;
  }
  if (literals.includes(norm)) return null;
  if (field.accepts.includes("date") && !/\d|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|week|month|day/i.test(v.value)) {
    return "needs a date (or an explicit flexible)";
  }
  if (field.accepts.includes("amount") && !/[\d$₹€£]/.test(v.value)) {
    return "needs an amount (or an explicit open/flexible)";
  }
  if (field.accepts.includes("count") && !/\d/.test(v.value)) return "needs a number";
  return null;
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export function digestOf(
  instance: SpecInstance,
  request: string,
  decisions: SpecDecision[] = [],
): string {
  const payload = {
    spec: instance.type,
    request: foldText(request),
    values: Object.entries(instance.values)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([path, v]) => [path, v.value, v.source]),
    decisions: decisions.map((d) => ({ ...d })),
  };
  return sha256(canonical(payload));
}

export function validateSpec(
  instance: SpecInstance,
  request: string,
  ledger: LedgerEntry[] = [],
): SpecResult {
  const decisions: SpecDecision[] = ledger.map((e) => ({
    questionId: e.questionId,
    option: e.option,
    quote: e.evidence.text,
    ...(e.at ? { at: e.at } : {}),
  }));
  const fields = specFilesFor(instance.type);
  const errors: SpecError[] = [];
  const paths = Object.keys(instance.values);

  for (const field of fields) {
    if (!field.required) continue;
    const re = pathRegex(field.path);
    const matching = paths.filter((p) => re.test(p));
    const exact = instance.values[field.path];
    if (matching.length === 0 && !exact) {
      errors.push({
        path: field.path,
        message: `required by ${instance.type}.spec`,
        suggestion: suggestionFor(field.path),
      });
      continue;
    }
    for (const p of matching.length > 0 ? matching : [field.path]) {
      const problem = checkValue(instance.values[p], field);
      if (problem) {
        errors.push({
          path: p,
          message: problem,
          itemId: instance.values[p].itemId,
          suggestion: suggestionFor(field.path),
        });
      }
    }
  }

  const depth = (p: string) => p.split(".").length;
  errors.sort((a, b) => depth(a.path) - depth(b.path) || a.path.localeCompare(b.path));

  return {
    ok: errors.length === 0,
    specId: instance.type,
    errors,
    digest: digestOf(instance, request, decisions),
    defined: Math.max(0, fields.length - errors.length),
    required: fields.length,
    decisions,
  };
}

/** The machine-verifiable lock is only produced for a valid brief. */
export function exportLock(result: SpecResult, request: string): string | null {
  if (!result.ok) return null;
  return JSON.stringify(
    {
      ok: true,
      spec: result.specId,
      digest: result.digest,
      decisions: result.decisions,
      request: foldText(request),
    },
    null,
    2,
  ) + "\n";
}
