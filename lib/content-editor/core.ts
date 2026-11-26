/**
 * Pure logic of the text editor: which content paths the club may edit, how saved changes are
 * applied over the texts in code, and how a save request is validated. No Next.js, KV or alias
 * imports, so `node --test` can load it directly.
 */

/** Path → text, flat: "hero.title", "faq.items.2.a". Only what the club changed is stored. */
export type Overrides = Record<string, string>;

export interface TextField {
  path: string;
  value: string;
}

/** Keys whose value drives links, images, anchors or page logic: editing them breaks the page. */
export const NON_TEXT_KEYS: ReadonlySet<string> = new Set([
  "id",
  "slug",
  "href",
  "url",
  "src",
  "image",
  "images",
  "photo",
  "photoKey",
  "icon",
  "kind",
  "color",
  "mapsUrl",
  "streetAddress",
]);

/** Subtrees only read by search engines as structured data, never shown on the page. */
export const HIDDEN_KEYS: ReadonlySet<string> = new Set(["breadcrumb", "schema"]);

/** Club facts (addresses) out of this editor's scope, per module; `*` matches one segment. */
export const EXCLUDED_PATHS: Readonly<Record<string, readonly string[]>> = {
  centers: ["centers.*.address"],
};

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function matchesPattern(pattern: string, segments: string[]): boolean {
  const parts = pattern.split(".");
  return parts.length === segments.length && parts.every((part, i) => part === "*" || part === segments[i]);
}

export function isEditablePath(module: string, path: string): boolean {
  const segments = path.split(".");
  if (segments.some((segment) => segment === "")) return false;
  if (segments.some((segment) => NON_TEXT_KEYS.has(segment) || HIDDEN_KEYS.has(segment))) return false;
  return !(EXCLUDED_PATHS[module] ?? []).some((pattern) => matchesPattern(pattern, segments));
}

/** Every editable text of a content object, in page order. Arrays are walked item by item. */
export function collectTextFields(module: string, content: unknown): TextField[] {
  const fields: TextField[] = [];
  const walk = (value: unknown, segments: string[]) => {
    if (typeof value === "string") {
      const path = segments.join(".");
      if (segments.length > 0 && isEditablePath(module, path)) fields.push({ path, value });
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item, i) => walk(item, [...segments, String(i)]));
      return;
    }
    if (isPlainObject(value)) {
      for (const [key, child] of Object.entries(value)) walk(child, [...segments, key]);
    }
  };
  walk(content, []);
  return fields;
}

/** Only follows own properties and replaces existing string leaves: no new keys, no other types. */
function setExistingString(target: unknown, segments: string[], value: string): void {
  let node: unknown = target;
  for (const segment of segments.slice(0, -1)) {
    if (!(isPlainObject(node) || Array.isArray(node)) || !Object.hasOwn(node, segment)) return;
    node = (node as Record<string, unknown>)[segment];
  }
  const last = segments[segments.length - 1];
  if (!(isPlainObject(node) || Array.isArray(node)) || !Object.hasOwn(node, last)) return;
  const holder = node as Record<string, unknown>;
  if (typeof holder[last] === "string") holder[last] = value;
}

/**
 * The defaults with the club's changes on top. Changes to paths that are not editable texts
 * (or no longer exist in code) are ignored. The defaults object is never mutated.
 */
export function applyOverrides<T>(module: string, defaults: T, overrides: unknown): T {
  if (!isPlainObject(overrides)) return defaults;
  const entries = Object.entries(overrides).filter(
    ([path, value]) => typeof value === "string" && isEditablePath(module, path),
  );
  if (entries.length === 0) return defaults;
  const result = structuredClone(defaults);
  for (const [path, value] of entries) setExistingString(result, path.split("."), value as string);
  return result;
}

/** Room to rewrite a text, but not to paste a whole article into a button. */
export function maxLengthFor(original: string): number {
  return Math.min(2000, Math.max(120, original.length * 3));
}

export function normalizeText(value: string): string {
  return value.replace(/\r\n?/g, "\n").replace(CONTROL_CHARS, "").trim();
}

export type ChangeProblem = "invalid" | "unknown" | "not-text" | "empty" | "too-long";

export interface ChangeIssue {
  path: string;
  problem: ChangeProblem;
  max?: number;
}

export type ValidationResult = { ok: true; overrides: Overrides } | { ok: false; issues: ChangeIssue[] };

/**
 * Checks a save request: a flat map of path → text. Every path must be an editable text of the
 * defaults; texts are normalized and those equal to the original are dropped, so the result is
 * exactly what has to be stored.
 */
export function validateChanges(module: string, defaults: unknown, input: unknown): ValidationResult {
  const originals = new Map(collectTextFields(module, defaults).map(({ path, value }) => [path, value]));
  if (!isPlainObject(input) || Object.keys(input).length > originals.size) {
    return { ok: false, issues: [{ path: "", problem: "invalid" }] };
  }

  const issues: ChangeIssue[] = [];
  const overrides: Overrides = {};
  for (const [path, raw] of Object.entries(input)) {
    const original = originals.get(path);
    if (original === undefined) {
      issues.push({ path, problem: "unknown" });
      continue;
    }
    if (typeof raw !== "string") {
      issues.push({ path, problem: "not-text" });
      continue;
    }
    const text = normalizeText(raw);
    const max = maxLengthFor(original);
    if (!text && original.trim()) issues.push({ path, problem: "empty" });
    else if (text.length > max) issues.push({ path, problem: "too-long", max });
    else if (text !== original) overrides[path] = text;
  }
  return issues.length > 0 ? { ok: false, issues } : { ok: true, overrides };
}
