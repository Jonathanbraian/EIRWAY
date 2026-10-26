export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;
export type UtmData = Partial<Record<(typeof UTM_KEYS)[number], string>>;
const STORAGE_KEY = "eirway_utm";

/** Stores UTM parameters on first touch so they survive navigation to the form. */
export function captureUtm(search: string): void {
  try {
    const params = new URLSearchParams(search);
    const found: UtmData = {};
    for (const key of UTM_KEYS) {
      const value = params.get(key);
      if (value) found[key] = value.slice(0, 128);
    }
    if (Object.keys(found).length > 0) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found));
  } catch {
    // Storage may be unavailable (private mode): UTMs are best effort.
  }
}

export function readUtm(): UtmData {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}") as UtmData;
  } catch {
    return {};
  }
}
