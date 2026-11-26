"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, ExternalLink, Loader2, Search } from "lucide-react";
import TextFieldEditor from "@/components/admin/TextFieldEditor";
import { CONTENT_MODULE_IDS, CONTENT_MODULE_INFO, type ContentModuleId } from "@/lib/content-editor/modules";
import type { EditorField, EditorView } from "@/lib/content-editor/view";
import { localePath, type Locale } from "@/lib/i18n/config";

const LANGUAGES: { id: Locale; name: string }[] = [
  { id: "es", name: "Castellano" },
  { id: "eu", name: "Euskera" },
];

const UNSAVED_WARNING = "Tienes cambios sin guardar. Si cambias de página o de idioma, se pierden. ¿Seguir?";

type Status = { kind: "idle" } | { kind: "saved" } | { kind: "error"; messages: string[] };

interface Block {
  group?: string;
  fields: EditorField[];
}

function searchable(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function draftsOf(view: EditorView): Record<string, string> {
  return Object.fromEntries(view.fields.map((field) => [field.path, field.value]));
}

/** Sections in page order; inside each, consecutive fields of the same list item form a block. */
function groupFields(fields: EditorField[]) {
  const sections: { name: string; blocks: Block[] }[] = [];
  for (const field of fields) {
    let section = sections.find((s) => s.name === field.section);
    if (!section) sections.push((section = { name: field.section, blocks: [] }));
    const last = section.blocks[section.blocks.length - 1];
    if (last && last.group === field.group) last.fields.push(field);
    else section.blocks.push({ group: field.group, fields: [field] });
  }
  return sections;
}

export default function TextsPage() {
  const [module, setModule] = useState<ContentModuleId>("home");
  const [locale, setLocale] = useState<Locale>("es");
  const [reload, setReload] = useState(0);
  const [view, setView] = useState<EditorView | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/admin/content?module=${module}&locale=${locale}`)
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(Array.isArray(body.errors) ? body.errors[0] : "No se han podido cargar los textos.");
        }
        return body as EditorView;
      })
      .then((data) => {
        if (cancelled) return;
        setView(data);
        setDrafts(draftsOf(data));
      })
      .catch((error: Error) => {
        if (!cancelled) setLoadError(error.message || "No se han podido cargar los textos.");
      });
    return () => {
      cancelled = true;
    };
  }, [module, locale, reload]);

  const unsavedCount = view ? view.fields.filter((f) => drafts[f.path] !== f.value).length : 0;
  const changedCount = view ? view.fields.filter((f) => f.value !== f.original).length : 0;

  useEffect(() => {
    if (unsavedCount === 0) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsavedCount]);

  const sections = useMemo(() => {
    if (!view) return [];
    const needle = searchable(query.trim());
    const fields = needle
      ? view.fields.filter((f) =>
          [f.section, f.group ?? "", f.label, f.original, drafts[f.path] ?? ""].some((text) =>
            searchable(text).includes(needle),
          ),
        )
      : view.fields;
    return groupFields(fields);
  }, [view, drafts, query]);

  function changeTarget(next: { module?: ContentModuleId; locale?: Locale }) {
    if (unsavedCount > 0 && !window.confirm(UNSAVED_WARNING)) return;
    setView(null);
    setLoadError(null);
    setStatus({ kind: "idle" });
    setFieldErrors({});
    setQuery("");
    if (next.module) setModule(next.module);
    if (next.locale) setLocale(next.locale);
  }

  function updateDraft(path: string, value: string) {
    setDrafts((current) => ({ ...current, [path]: value }));
    if (status.kind === "saved") setStatus({ kind: "idle" });
    if (fieldErrors[path]) {
      setFieldErrors((current) => {
        const next = { ...current };
        delete next[path];
        return next;
      });
    }
  }

  async function handleSave() {
    if (!view) return;
    setSaving(true);
    setStatus({ kind: "idle" });
    setFieldErrors({});
    const changes = Object.fromEntries(
      view.fields.filter((f) => drafts[f.path].trim() !== f.original).map((f) => [f.path, drafts[f.path]]),
    );
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ module: view.module, locale: view.locale, changes }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const messages: string[] = Array.isArray(body.errors) && body.errors.length > 0
          ? body.errors
          : ["No se han podido guardar los cambios."];
        setStatus({ kind: "error", messages });
        setFieldErrors(body.fieldErrors ?? {});
        return;
      }
      const next = body as EditorView;
      setView(next);
      setDrafts(draftsOf(next));
      setStatus({ kind: "saved" });
    } catch {
      setStatus({
        kind: "error",
        messages: ["No se han podido guardar los cambios. Comprueba la conexión e inténtalo de nuevo."],
      });
    } finally {
      setSaving(false);
    }
  }

  const info = CONTENT_MODULE_INFO[module];
  const canSave = Boolean(view?.storageReady) && unsavedCount > 0 && !saving;

  return (
    <div className="max-w-3xl pb-40">
      <h1 className="font-display font-bold text-2xl text-[var(--color-charcoal)] mb-1">Textos de la web</h1>
      <p className="text-[var(--color-steel)] text-sm mb-6">Cambia lo que dice cada página sin tocar su diseño.</p>

      <div className="mb-6 space-y-2 rounded-2xl border border-gray-100 bg-white p-5 text-sm leading-relaxed text-[var(--color-steel)] shadow-sm">
        <p>
          Puedes cambiar títulos, párrafos, botones, listas y preguntas frecuentes. Las fotos, los enlaces, el
          teléfono, el email y las direcciones no se cambian desde aquí.
        </p>
        <p>Cuando pulsas «Guardar cambios», la web muestra el texto nuevo en unos segundos.</p>
        <p>
          El castellano y el euskera se guardan por separado: si cambias un texto en castellano, cambia también
          su versión en euskera.
        </p>
        <p>«Volver al original» recupera el texto de siempre de ese campo; después, guarda.</p>
      </div>

      <div className="mb-6 flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="page" className="block text-xs font-medium text-[var(--color-steel)] mb-1.5">
            Página
          </label>
          <select
            id="page"
            value={module}
            onChange={(e) => changeTarget({ module: e.target.value as ContentModuleId })}
            className="w-full max-w-xs border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white outline-none cursor-pointer focus:border-[var(--color-moss)]"
          >
            {CONTENT_MODULE_IDS.map((id) => (
              <option key={id} value={id}>
                {CONTENT_MODULE_INFO[id].name}
              </option>
            ))}
          </select>
        </div>
        <div role="group" aria-label="Idioma" className="flex rounded-xl border border-gray-200 bg-white p-1">
          {LANGUAGES.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={locale === id}
              onClick={() => locale !== id && changeTarget({ locale: id })}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                locale === id
                  ? "bg-[var(--color-forest)] text-white"
                  : "text-[var(--color-steel)] hover:text-[var(--color-charcoal)]"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
        <a
          href={localePath(locale, info.path)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-[var(--color-forest)] hover:underline"
        >
          Ver la página <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      {view && !view.storageReady && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <p>
            El almacenamiento (Vercel KV) no está configurado en este entorno: se muestran los textos de la web y
            no se puede guardar todavía.
          </p>
        </div>
      )}

      {loadError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
          <p>{loadError}</p>
          <button
            type="button"
            onClick={() => {
              setLoadError(null);
              setReload((n) => n + 1);
            }}
            className="mt-2 font-medium underline"
          >
            Reintentar
          </button>
        </div>
      ) : !view ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--color-stone)]" />
        </div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 w-4 h-4 -translate-y-1/2 text-[var(--color-stone)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar un texto en esta página"
                aria-label="Buscar un texto en esta página"
                className="w-full border border-gray-200 rounded-xl py-2 pl-9 pr-3 text-sm bg-white outline-none focus:border-[var(--color-moss)]"
              />
            </div>
            <p className="text-xs text-[var(--color-stone)]">
              {view.fields.length} textos · {changedCount === 1 ? "1 cambiado" : `${changedCount} cambiados`}
            </p>
          </div>

          {sections.length === 0 && (
            <p className="py-8 text-sm text-[var(--color-steel)]">
              Ningún texto de esta página contiene «{query.trim()}». Prueba con otra palabra o cambia de página.
            </p>
          )}

          <div className="space-y-6">
            {sections.map((section) => (
              <section
                key={section.name}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
              >
                <h2 className="font-display font-semibold text-[var(--color-charcoal)] mb-5">{section.name}</h2>
                <div className="space-y-6">
                  {section.blocks.map((block, i) => (
                    <div
                      key={`${block.group ?? ""}-${i}`}
                      className={block.group ? "space-y-5 rounded-xl bg-[var(--color-surface)] p-4" : "space-y-6"}
                    >
                      {block.group && (
                        <h3 className="text-sm font-semibold text-[var(--color-moss)]">{block.group}</h3>
                      )}
                      {block.fields.map((field) => (
                        <TextFieldEditor
                          key={field.path}
                          field={field}
                          draft={drafts[field.path] ?? field.value}
                          error={fieldErrors[field.path]}
                          onChange={(value) => updateDraft(field.path, value)}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {(unsavedCount > 0 || status.kind !== "idle") && (
            <div className="fixed bottom-6 right-6 z-20 w-[min(30rem,calc(100vw-3rem))] rounded-2xl border border-gray-100 bg-white p-3 shadow-lg">
              {status.kind === "error" && (
                <ul className="mb-3 max-h-40 space-y-1 overflow-auto px-1 text-sm text-red-700" role="alert">
                  {status.messages.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              )}
              <div className="flex items-center justify-between gap-3">
                <p className="px-1 text-sm text-[var(--color-steel)]" role="status">
                  {status.kind === "saved" && unsavedCount === 0 ? (
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-forest)]">
                      <Check className="w-4 h-4" aria-hidden="true" /> Guardado. Ya está en la web.
                    </span>
                  ) : unsavedCount === 1 ? (
                    "1 cambio sin guardar."
                  ) : (
                    `${unsavedCount} cambios sin guardar.`
                  )}
                </p>
                {unsavedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={!canSave}
                    className="btn-primary inline-flex shrink-0 items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                    {saving ? "Guardando…" : "Guardar cambios"}
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
