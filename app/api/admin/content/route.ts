import { NextRequest, NextResponse } from "next/server";
import { validateChanges } from "@/lib/content-editor/core";
import { isContentModuleId, type ContentModuleId } from "@/lib/content-editor/modules";
import { defaultContent } from "@/lib/content-editor/registry";
import { buildEditorView, describeIssues } from "@/lib/content-editor/view";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getContentOverrides, isKvConfigured, setContentOverrides } from "@/lib/kv";
import { expireContent } from "@/lib/site-content";

type Target = { module: ContentModuleId; locale: Locale };

function parseTarget(module: unknown, locale: unknown): Target | null {
  return isContentModuleId(module) && typeof locale === "string" && isLocale(locale) ? { module, locale } : null;
}

function invalidTarget() {
  return NextResponse.json({ errors: ["Página o idioma no válidos."] }, { status: 400 });
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const target = parseTarget(searchParams.get("module"), searchParams.get("locale"));
  if (!target) return invalidTarget();

  if (!isKvConfigured()) return NextResponse.json(buildEditorView(target.module, target.locale, {}, false));
  try {
    const overrides = await getContentOverrides(target.module, target.locale);
    return NextResponse.json(buildEditorView(target.module, target.locale, overrides, true));
  } catch (error) {
    // Showing the defaults here would let the next save wipe the club's changes.
    console.error("[admin/content] read", error);
    return NextResponse.json(
      { errors: ["No se han podido leer los textos guardados. Inténtalo de nuevo en unos minutos."] },
      { status: 503 },
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isKvConfigured()) {
    return NextResponse.json(
      { errors: ["El almacenamiento (Vercel KV) no está configurado: no se puede guardar todavía."] },
      { status: 503 },
    );
  }

  const body: unknown = await request.json().catch(() => null);
  const raw = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const target = parseTarget(raw.module, raw.locale);
  if (!target) return invalidTarget();

  const result = validateChanges(target.module, defaultContent(target.module, target.locale), raw.changes);
  if (!result.ok) return NextResponse.json(describeIssues(target.module, result.issues), { status: 400 });

  try {
    await setContentOverrides(target.module, target.locale, result.overrides);
  } catch (error) {
    console.error("[admin/content] save", error);
    return NextResponse.json(
      { errors: ["No se han podido guardar los cambios. Inténtalo de nuevo."] },
      { status: 500 },
    );
  }
  expireContent(target.module, target.locale);
  return NextResponse.json(buildEditorView(target.module, target.locale, result.overrides, true));
}
