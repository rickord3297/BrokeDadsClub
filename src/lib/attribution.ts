/** Where a visitor came from before they signed up. Shared by the browser capture and the API. */
export type Attribution = {
  referrer?: string;
  landing_path?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  /** Which ad click id was on the landing URL (fbclid, gclid, ttclid...). The id itself is not kept. */
  click_source?: string;
};

const STORAGE_KEY = "bdc_attribution";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const CLICK_IDS = ["fbclid", "gclid", "ttclid", "msclkid", "epik", "twclid"] as const;
const FIELDS = [...UTM_KEYS, "referrer", "landing_path", "click_source"] as const;

function clip(value: string, max: number): string {
  return value.trim().slice(0, max);
}

/**
 * Run once per full page load. A landing URL with UTMs or an ad click id replaces what we
 * had (the newest campaign gets credit). Otherwise the first external referrer is kept.
 */
export function captureAttribution(): void {
  try {
    const url = new URL(window.location.href);
    const params = url.searchParams;
    const campaign: Attribution = {};
    for (const key of UTM_KEYS) {
      const value = params.get(key);
      if (value) campaign[key] = clip(value, 120);
    }
    const click = CLICK_IDS.find((key) => params.has(key));
    if (click) campaign.click_source = click;

    let referrer: string | undefined;
    if (document.referrer) {
      const ref = new URL(document.referrer);
      if (ref.hostname !== url.hostname) referrer = clip(`${ref.origin}${ref.pathname}`, 200);
    }

    const existing = readStored();
    const hasCampaign = Object.keys(campaign).length > 0;
    if (!hasCampaign && (existing || !referrer)) return;

    const next: Attribution = {
      ...campaign,
      ...(referrer ? { referrer } : {}),
      landing_path: clip(url.pathname, 200),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ at: Date.now(), data: next }));
  } catch {
    // Private mode or blocked storage: signups still work, just without attribution.
  }
}

function readStored(): Attribution | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at?: number; data?: Attribution };
    if (!parsed.at || Date.now() - parsed.at > MAX_AGE_MS) return null;
    return parsed.data ?? null;
  } catch {
    return null;
  }
}

/** Browser: attribution to send with a signup. Falls back to the current page when nothing was stored. */
export function readAttribution(): Attribution {
  return readStored() ?? { landing_path: clip(window.location.pathname, 200) };
}

/** Server: keep only known string fields, trimmed, so the API never stores arbitrary JSON. */
export function sanitizeAttribution(value: unknown): Attribution {
  if (!value || typeof value !== "object") return {};
  const input = value as Record<string, unknown>;
  const clean: Attribution = {};
  for (const key of FIELDS) {
    const raw = input[key];
    if (typeof raw === "string" && raw.trim()) {
      clean[key] = clip(raw, key === "referrer" || key === "landing_path" ? 200 : 120);
    }
  }
  return clean;
}
