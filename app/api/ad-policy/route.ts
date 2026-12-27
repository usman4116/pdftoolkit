export const dynamic = "force-dynamic";

// No geography-based implied consent. Legacy ad-frame placements are disabled.
export function GET() {
  return Response.json({ autoDisplay: false }, {
    headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}
