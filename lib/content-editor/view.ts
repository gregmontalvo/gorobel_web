import { collectTextFields, maxLengthFor, type ChangeIssue, type Overrides } from "@/lib/content-editor/core";
import { describeField, type FieldDescription } from "@/lib/content-editor/labels";
import type { ContentModuleId } from "@/lib/content-editor/modules";
import { defaultContent } from "@/lib/content-editor/registry";
import type { Locale } from "@/lib/i18n/config";

export interface EditorField extends FieldDescription {
  path: string;
  original: string;
  value: string;
  maxLength: number;
}

export interface EditorView {
  module: ContentModuleId;
  locale: Locale;
  storageReady: boolean;
  fields: EditorField[];
}

/** Every editable text of a page in one language, with its label and the club's saved version. */
export function buildEditorView(
  module: ContentModuleId,
  locale: Locale,
  overrides: Overrides,
  storageReady: boolean,
): EditorView {
  const reference = defaultContent(module, "es");
  const fields = collectTextFields(module, defaultContent(module, locale)).map(({ path, value }) => ({
    path,
    ...describeField(module, path, reference),
    original: value,
    value: typeof overrides[path] === "string" ? overrides[path] : value,
    maxLength: maxLengthFor(value),
  }));
  // Search-engine texts matter less to the club than what the page shows: they go last.
  const isMeta = (field: EditorField) => field.path.startsWith("meta.");
  fields.sort((a, b) => Number(isMeta(a)) - Number(isMeta(b)));
  return { module, locale, storageReady, fields };
}

/** Spanish messages for the admin: one list for the top of the screen and one per field. */
export function describeIssues(module: ContentModuleId, issues: ChangeIssue[]) {
  const reference = defaultContent(module, "es");
  const errors = new Set<string>();
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    if (issue.problem === "empty" || issue.problem === "too-long") {
      const { section, group, label } = describeField(module, issue.path, reference);
      const where = `«${label}» (${section}${group ? `, ${group}` : ""})`;
      if (issue.problem === "empty") {
        errors.add(`${where} no puede quedar vacío. Para recuperar el texto de siempre, pulsa «Volver al original».`);
        fieldErrors[issue.path] = "No puede quedar vacío.";
      } else {
        errors.add(`${where} tiene más de ${issue.max} caracteres. Acórtalo un poco.`);
        fieldErrors[issue.path] = `Máximo ${issue.max} caracteres.`;
      }
    } else {
      errors.add("Algún campo no se puede cambiar desde aquí. Recarga la página e inténtalo de nuevo.");
    }
  }
  return { errors: [...errors], fieldErrors };
}
