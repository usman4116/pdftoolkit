export const dynamic = "force-dynamic";

// Vercel provides a country code; do not store it or transmit it to the ad provider.
// Only enable default banners where we have reviewed the current policy context.
// Consent stays opt-in in consent-required or unknown regions.
export function GET(request: Request) {
  const country = request.headers.get("x-vercel-ip-country")?.toUpperCase();
  const privacySignal = request.headers.get("sec-gpc") === "1";
  return Response.json({ autoDisplay: country === "PK" && !privacySignal }, {
    headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}
