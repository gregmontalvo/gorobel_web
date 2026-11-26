import { activities } from "@/lib/content/activities";
import { centers } from "@/lib/content/centers";
import { club } from "@/lib/content/club";
import { community } from "@/lib/content/community";
import { contact } from "@/lib/content/contact";
import { home } from "@/lib/content/home";
import { newCenter } from "@/lib/content/new-center";
import type { ContentModuleId } from "@/lib/content-editor/modules";
import type { Locale, Localized } from "@/lib/i18n/config";

/** The texts in code: what the web shows when the club has not changed anything. */
export const CONTENT_DEFAULTS = {
  home,
  activities,
  centers,
  club,
  community,
  contact,
  "new-center": newCenter,
} satisfies Record<ContentModuleId, Localized<object>>;

export type ContentOf<M extends ContentModuleId> = (typeof CONTENT_DEFAULTS)[M]["es"];

export function defaultContent<M extends ContentModuleId>(module: M, locale: Locale): ContentOf<M> {
  return (CONTENT_DEFAULTS[module] as Localized<ContentOf<M>>)[locale];
}
