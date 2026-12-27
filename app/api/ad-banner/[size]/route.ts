import { AD_FRAMES_APPROVED } from "@/lib/ad-approval";

export const dynamic = "force-dynamic";

const BANNERS = {
  desktop: { key: "10755a56024a839af897c3be4a525bb2", width: 728, height: 90 },
  mobile: { key: "83cb85490bf160c152247ddda17932e9", width: 320, height: 50 },
  left: { key: "75a1a881038bc728e6043e28731c0fe6", width: 160, height: 600 },
  right: { key: "55defbc00cc44265ac6a4f46e5abcfaf", width: 160, height: 300 },
  rectangle: { key: "43bfdec361583e938f09a6c489ba4d32", width: 300, height: 250 },
} as const;

export async function GET(request: Request, { params }: { params: Promise<{ size: string }> }) {
  const { size } = await params;
  const banner = Object.prototype.hasOwnProperty.call(BANNERS, size)
    ? BANNERS[size as keyof typeof BANNERS] : undefined;
  const special = ["native", "social", "popunder"].includes(size);
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": "sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox; frame-ancestors 'self'; base-uri 'none'",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
  };
  // Only a same-origin iframe may load the ad. An ordinary direct visit or crawler
  // receives an inert response and cannot start advertising requests.
  if (!AD_FRAMES_APPROVED || (!banner && !special) || request.headers.get("sec-fetch-dest") !== "iframe" ||
      request.headers.get("sec-fetch-site") !== "same-origin") {
    return new Response("", { status: 404, headers });
  }
  const snippet = banner ? `<script>window.atOptions = ${JSON.stringify({ key: banner.key, format: "iframe", height: banner.height, width: banner.width, params: {} })};</script><script data-cfasync="false" src="https://bauval.org/22/${banner.key}"></script>` :
    size === "native" ? '<script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/2b20fc20c2daa4f498bcafb77c4cffa2"></script><div id="container-2b20fc20c2daa4f498bcafb77c4cffa2"></div>' :
    size === "social" ? '<script data-cfasync="false" src="https://bauval.org/14/3be48cc7ab4b113c80633068247bca4e"></script>' :
    '<p style="font:14px system-ui;color:#64748b">Sponsored advertisement. Clicking may open a new advertiser window.</p><button type="button" style="padding:10px;font:14px system-ui">Open sponsored advertiser (new window)</button><script data-cfasync="false" src="https://abscloud.org/1/04d041b07be17c13d8e9db6db0ad2981"></script>';
  // Publisher-provided Adsterra code in a standalone sandboxed document.
  const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Advertisement</title><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style></head><body>${snippet}</body></html>`;
  return new Response(body, { headers });
}
