import { consentCookie, getAdConsent, hasPrivacySignal, isSameOriginPost, directAdsEnabled, privateHeaders } from "@/lib/ad-consent";
import { SITE_URL } from "@/lib/seo/metadata";

export type PublicAdGuide = {
  path: string;
  title: string;
  description: string;
  article: string;
  tag: string;
};

const guideHeaders = {
  ...privateHeaders,
  "Content-Type": "text/html; charset=utf-8",
  // This is a direct document, never an embeddable ad frame.
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "frame-ancestors 'none'",
  "Vary": "Cookie, Sec-GPC",
};

function consentBlock(request: Request, guide: PublicAdGuide): string {
  const choice = getAdConsent(request);
  const gpc = hasPrivacySignal(request);
  const enabled = directAdsEnabled();
  const showAd = enabled && choice === "allow" && !gpc;
  return `<section class="advertising" aria-label="Optional advertising" id="advertising">
    <h2>Optional advertising</h2>
    <p>Adsterra may use cookies and receive your IP address, browser, device and page information to serve or measure ads. This guide has no file uploads or editing controls. All PDF tools remain free if you decline. Read our <a href="/privacy-policy">privacy policy</a> and <a href="https://adsterra.com/cookies/" rel="noopener noreferrer">Adsterra’s cookie policy</a>.</p>
    ${gpc ? '<p role="status">Your browser privacy signal is active. Advertising is disabled.</p>' :
      `<p role="status">${choice === "allow" ? "You allowed optional advertising." : choice === "decline" ? "You declined optional advertising." : "No advertising preference has been saved."}${!enabled ? " Direct advertising is currently paused." : ""}</p>
      <form method="post" action="${guide.path}">${choice === "allow" ? "" : '<button type="submit" name="choice" value="allow">Allow optional advertising</button>'}<button type="submit" name="choice" value="decline"${choice === "decline" ? " disabled" : ""}>Decline optional advertising</button></form>`}
    ${showAd ? `<div class="advertisement" aria-label="Advertisement"><p class="label">Advertisement</p>${guide.tag}</div>` : ""}
  </section>`;
}

// Standalone top-level response: no Next client runtime, app-provider,
// upload input, app state, or client-side router. All links perform full
// document navigations, not SPA transitions into file-handling pages.
export function renderGuide(request: Request, guide: PublicAdGuide) {
  const canonical = SITE_URL + guide.path;
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${guide.title}</title><meta name="description" content="${guide.description}"><meta name="robots" content="index, follow">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${guide.title}"><meta property="og:description" content="${guide.description}"><meta property="og:url" content="${canonical}">
<link rel="icon" href="/icon">
<style>
:root{color-scheme:light dark;--background:#f8fafc;--panel:#fff;--text:#0f172a;--muted:#475569;--line:#e2e8f0;--accent:#b91c1c}
@media(prefers-color-scheme:dark){:root{--background:#020617;--panel:#0f172a;--text:#f1f5f9;--muted:#cbd5e1;--line:#334155;--accent:#fca5a5}}
*{box-sizing:border-box}body{margin:0;font:16px/1.65 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:var(--background);color:var(--text)}
header,footer{background:var(--panel);border-bottom:1px solid var(--line)}footer{border-top:1px solid var(--line);border-bottom:0;margin-top:3rem}
header div,footer div,main{max-width:58rem;margin:auto;padding:1.15rem 1.3rem}header div{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}
nav{display:flex;gap:1rem;flex-wrap:wrap;font-size:.85rem}a{color:var(--accent);text-underline-offset:.2em}header .brand{font-size:1.25rem;font-weight:800;text-decoration:none}
main{padding-top:2.5rem;padding-bottom:1.5rem}h1{font-size:clamp(2rem,5vw,3.4rem);line-height:1.12;letter-spacing:-.045em;margin:.5rem 0 1rem}
h2{font-size:1.35rem;margin-top:2rem;margin-bottom:.5rem;line-height:1.25}h3{font-size:1.05rem;margin-bottom:.4rem}
p,li{color:var(--muted)}li{margin:.5rem 0}.eyebrow,.label{text-transform:uppercase;font-weight:700;letter-spacing:.1em;font-size:.72rem;color:var(--accent)}
.advertising{margin-top:2.2rem;border:1px solid var(--line);padding:1.3rem;border-radius:1rem;background:var(--panel)}.advertising h2{margin:0}.advertising p{font-size:.92rem}
form{display:flex;flex-wrap:wrap;gap:.65rem;margin:1rem 0}button{font:inherit;font-size:.9rem;border:1px solid var(--line);border-radius:.55rem;padding:.65rem .9rem;background:var(--panel);color:var(--text);cursor:pointer}
button:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
@media(max-width:380px){.advertising{margin-inline:-1rem;padding-inline:.25rem}}
.advertisement{margin-top:1.5rem}.label{color:var(--muted);font-size:.68rem}.advertisement .label{margin-bottom:.4rem}
footer p{font-size:.8rem}
</style></head><body>
<header><div><a class="brand" href="/">PDFToolkit</a><nav aria-label="Primary"><a href="/">All PDF tools</a><a href="/about">About</a><a href="/blog">Guides</a><a href="/privacy-policy">Privacy</a></nav></div></header>
<main><article>
${guide.article}</article>${consentBlock(request, guide)}</main>
<footer><div><nav aria-label="Footer"><a href="/">PDFToolkit</a><a href="/about">About</a><a href="/blog">Guides</a><a href="/privacy-policy#advertising-preferences">Privacy &amp; advertising choices</a><a href="/contact">Support</a></nav><p>PDFToolkit by <a href="https://www.theaethersync.com/">AetherSync</a>.</p></div></footer>
</body></html>`;
  return new Response(html, { headers: guideHeaders });
}

export async function updateGuideConsent(request: Request, guide: PublicAdGuide) {
  if (!isSameOriginPost(request)) return new Response(null, { status: 403, headers: privateHeaders });
  let form: FormData;
  try { form = await request.formData(); } catch { return new Response(null, { status: 400, headers: privateHeaders }); }
  const raw = form.get("choice");
  if (raw !== "allow" && raw !== "decline") return new Response(null, { status: 400, headers: privateHeaders });
  const choice = hasPrivacySignal(request) ? "decline" : raw;
  return new Response(null, { status: 303, headers: {
    ...privateHeaders,
    Location: guide.path + "#advertising",
    "Set-Cookie": consentCookie(choice),
  } });
}
