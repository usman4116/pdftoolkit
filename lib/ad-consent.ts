// Server-only consent handling. The direct guide never trusts an old
// localStorage choice, location, or implied consent.
export type AdConsent = "allow" | "decline" | null;
const CONSENT_COOKIE = "pdftoolkit_ad_consent_v2";

export function directAdsEnabled(): boolean {
  // Approved direct single-code content placements only. This kill switch
  // can disable delivery globally while preserving the consent gate.
  return process.env.PDFTOOLKIT_DIRECT_ADS_ENABLED !== "false";
}

export function hasPrivacySignal(request: Request): boolean {
  return request.headers.get("sec-gpc") === "1";
}

export function getAdConsent(request: Request): AdConsent {
  if (hasPrivacySignal(request)) return "decline";
  const match = (request.headers.get("cookie") || "")
    .split(";").map((part) => part.trim())
    .find((part) => part.startsWith(CONSENT_COOKIE + "="));
  const value = match?.slice(CONSENT_COOKIE.length + 1);
  return value === "allow" || value === "decline" ? value : null;
}

export function isSameOriginPost(request: Request): boolean {
  // State changes are never accepted through GET or cross-origin requests.
  const fetchSite = request.headers.get("sec-fetch-site");
  if (request.method !== "POST" || (fetchSite && fetchSite !== "same-origin")) return false;
  const rawOrigin = request.headers.get("origin");
  if (!rawOrigin) return false;
  let origin: URL;
  try { origin = new URL(rawOrigin); } catch { return false; }
  if (origin.origin !== rawOrigin) return false;
  const requestURL = new URL(request.url);
  if (origin.origin === requestURL.origin) return true;
  // Next can normalize its internal URL to localhost even when a browser
  // requested 127.0.0.1. A reverse proxy can likewise terminate TLS before
  // forwarding. Validate the actual Host header (never a forwarded Origin).
  const host = request.headers.get("host")?.toLowerCase();
  if (!host || origin.host !== host) return false;
  if (origin.protocol === "https:") return true;
  return origin.protocol === "http:" && requestURL.protocol === "http:" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
}

export function consentCookie(choice: Exclude<AdConsent, null>): string {
  // Only a preference, not an identifier. Browser settings can clear it.
  return CONSENT_COOKIE + "=" + choice + "; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict";
}

export const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
