import { consentCookie, getAdConsent, hasPrivacySignal, isSameOriginPost, directAdsEnabled, privateHeaders } from "@/lib/ad-consent";

export const dynamic = "force-dynamic";

function response(request: Request, cookie?: string, choice = getAdConsent(request)) {
  return Response.json({
    choice,
    privacySignal: hasPrivacySignal(request),
    enabled: directAdsEnabled(),
  }, { headers: {
    ...privateHeaders,
    "X-Robots-Tag": "noindex, nofollow",
    ...(cookie ? { "Set-Cookie": cookie } : {}),
  } });
}

export function GET(request: Request) {
  return response(request);
}

export async function POST(request: Request) {
  if (!isSameOriginPost(request)) return new Response(null, { status: 403, headers: privateHeaders });
  let choice: unknown;
  try { choice = (await request.json()).choice; } catch { return new Response(null, { status: 400, headers: privateHeaders }); }
  if (choice !== "allow" && choice !== "decline") return new Response(null, { status: 400, headers: privateHeaders });
  if (hasPrivacySignal(request)) choice = "decline";
  const selected = choice as "allow" | "decline";
  return response(request, consentCookie(selected), selected);
}
