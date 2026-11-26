import { revalidateTag, unstable_cache } from "next/cache";
import { applyOverrides } from "@/lib/content-editor/core";
import type { ContentModuleId } from "@/lib/content-editor/modules";
import { defaultContent, type ContentOf } from "@/lib/content-editor/registry";
import { getContentOverrides, isKvConfigured } from "@/lib/kv";
import type { Locale } from "@/lib/i18n/config";
import { withTimeout } from "@/lib/utils";

/** A slow or unreachable KV must not hold the page: past this, the texts in code are shown. */
const KV_READ_TIMEOUT_MS = 2000;
/** Safety net only: saves expire the cache by tag right away. */
const REFRESH_SECONDS = 60 * 60;

export function contentTag(module: ContentModuleId, locale: Locale): string {
  return `content:${module}:${locale}`;
}

function cachedOverrides(module: ContentModuleId, locale: Locale) {
  return unstable_cache(() => getContentOverrides(module, locale), ["content-overrides", module, locale], {
    tags: [contentTag(module, locale)],
    revalidate: REFRESH_SECONDS,
  })();
}

/**
 * The page texts: the defaults in code with the club's changes on top. Cached per module and
 * language; when KV is missing, fails or is slow, the defaults are returned and the page renders.
 */
export async function getContent<M extends ContentModuleId>(module: M, locale: Locale): Promise<ContentOf<M>> {
  const defaults = defaultContent(module, locale);
  if (!isKvConfigured()) return defaults;
  try {
    const overrides = await withTimeout(cachedOverrides(module, locale), KV_READ_TIMEOUT_MS);
    return applyOverrides(module, defaults, overrides);
  } catch (error) {
    console.warn(
      `[content] ${module}:${locale} changes unavailable, using the texts in code:`,
      error instanceof Error ? error.message : error,
    );
    return defaults;
  }
}

/** Expires the cached texts now, so the next visit renders the saved version. */
export function expireContent(module: ContentModuleId, locale: Locale): void {
  revalidateTag(contentTag(module, locale), { expire: 0 });
}
