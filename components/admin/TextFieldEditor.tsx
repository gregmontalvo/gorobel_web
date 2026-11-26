"use client";

import { RotateCcw } from "lucide-react";
import type { EditorField } from "@/lib/content-editor/view";

const inputClass =
  "w-full border border-gray-200 rounded-xl px-3 py-2 text-sm leading-relaxed outline-none focus:border-[var(--color-moss)] bg-[var(--color-surface)] resize-y [field-sizing:content] max-h-96";

interface Props {
  field: EditorField;
  draft: string;
  error?: string;
  onChange: (value: string) => void;
}

/** Fallback height for browsers without `field-sizing`, which grows the box with its text. */
function rowsFor(text: string): number {
  const lineBreaks = text.match(/\n/g)?.length ?? 0;
  return Math.min(8, Math.max(1, Math.ceil(text.length / 60) + lineBreaks));
}

export default function TextFieldEditor({ field, draft, error, onChange }: Props) {
  const changed = draft.trim() !== field.original;
  const unsaved = draft !== field.value;
  const id = `text-${field.path}`;
  const nearLimit = draft.length > field.maxLength * 0.9;

  return (
    <div
      className={`border-l-2 pl-4 ${
        error ? "border-red-400" : unsaved ? "border-amber-400" : changed ? "border-[var(--color-sage)]" : "border-transparent"
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-1.5">
        <label htmlFor={id} className="text-sm font-medium text-[var(--color-charcoal)]">
          {field.label}
        </label>
        <div className="flex items-center gap-3 text-xs">
          {unsaved ? (
            <span className="font-medium text-amber-700">Sin guardar</span>
          ) : (
            changed && (
              <span className="rounded-full bg-[var(--color-sand-light)] px-2 py-0.5 font-medium text-[var(--color-forest)]">
                Cambiado
              </span>
            )
          )}
          {changed && (
            <button
              type="button"
              onClick={() => onChange(field.original)}
              className="inline-flex items-center gap-1 font-medium text-[var(--color-forest)] hover:underline"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              Volver al original
            </button>
          )}
        </div>
      </div>
      {field.hint && <p className="text-xs text-[var(--color-stone)] mb-1.5">{field.hint}</p>}
      <textarea
        id={id}
        value={draft}
        rows={rowsFor(draft)}
        maxLength={field.maxLength}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        className={`${inputClass} ${error ? "border-red-300" : ""}`}
      />
      <div className="mt-1 flex justify-between gap-4 text-[11px] text-[var(--color-stone)]">
        <span className="truncate" title={field.path}>
          {field.path}
        </span>
        <span className={`shrink-0 ${nearLimit ? "text-amber-700" : ""}`}>
          {draft.length} / {field.maxLength}
        </span>
      </div>
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
      {changed && (
        <p className="mt-1.5 text-xs text-[var(--color-steel)]">
          <span className="font-medium">Texto original:</span> {field.original || "(vacío)"}
        </p>
      )}
    </div>
  );
}
