import { revalidateTag, unstable_cache } from "next/cache";
import { getSiteSettings, type SiteBanner } from "@/lib/kv";
import type { Locale } from "@/lib/i18n/config";
import { withTimeout } from "@/lib/utils";

export interface ActiveBanner {
  text: string;
  ctaLabel: string;
  ctaHref: string;
}

const SETTINGS_TAG = "site:settings";
/** Same bound as the page texts: an unreachable KV hides the notice instead of holding the page. */
const READ_TIMEOUT_MS = 2000;

/**
 * Cached so the pages that show the notice stay static. Saving the settings expires it at once;
 * the interval bounds how long a notice stays up after its expiry date.
 */
const getCachedSettings = unstable_cache(getSiteSettings, ["site-settings"], {
  tags: [SETTINGS_TAG],
  revalidate: 5 * 60,
});

export function expireSiteSettings(): void {
  revalidateTag(SETTINGS_TAG, { expire: 0 });
}

/** The notice to show now, or null. Never throws: a settings outage must not take the page down. */
export async function getActiveBanner(locale: Locale): Promise<ActiveBanner | null> {
  let banner: SiteBanner | null | undefined;
  try {
    banner = (await withTimeout(getCachedSettings(), READ_TIMEOUT_MS)).banner;
  } catch {
    return null;
  }
  if (!banner?.active) return null;
  if (banner.expiresAt && new Date(banner.expiresAt).getTime() < Date.now()) return null;
  const text = banner.text[locale] || banner.text.es;
  if (!text) return null;
  return {
    text,
    ctaLabel: banner.ctaLabel[locale] || banner.ctaLabel.es,
    ctaHref: banner.ctaHref,
  };
}
