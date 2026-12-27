"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

interface AdSlotProps {
  slotId?: string;
  format?: "auto" | "horizontal" | "rectangle" | "vertical";
  className?: string;
  label?: string;
}

// Do not run advertising scripts on pages that handle uploaded files, or
// contact/legal pages. One banner only on the public home and guide pages.
const PUBLIC_CONTENT_SLOTS = new Set([
  "home-middle-banner",
  "blog-bottom-banner",
  "blog-post-content-banner",
]);

const PREFERENCE_KEY = "pdftoolkit-advertising-consent-v1";
type Preference = "allow" | "decline" | null;

const BANNERS = {
  desktop: { key: "10755a56024a839af897c3be4a525bb2", width: 728, height: 90 },
  mobile: { key: "83cb85490bf160c152247ddda17932e9", width: 320, height: 50 },
} as const;

function bannerDocument(banner: (typeof BANNERS)[keyof typeof BANNERS]) {
  // The exact publisher-provided banner code runs only inside an opaque-origin
  // sandbox. No access to the surrounding application, uploads, or localStorage.
  const options = JSON.stringify({
    key: banner.key,
    format: "iframe",
    height: banner.height,
    width: banner.width,
    params: {},
  });
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Advertisement</title><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style></head><body><script>var atOptions = ${options};</script><script data-cfasync="false" src="https://bauval.org/22/${banner.key}"></script></body></html>`;
}

export function AdSlot(props: AdSlotProps) {
  if (!props.slotId || !PUBLIC_CONTENT_SLOTS.has(props.slotId)) return null;
  return <ContentAd {...props} />;
}

function ContentAd({ className = "", label = "Advertisement" }: AdSlotProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const [preference, setPreference] = useState<Preference>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PREFERENCE_KEY);
      if (saved === "allow" || saved === "decline") setPreference(saved);
    } catch { /* User storage can be disabled. */ }
    setReady(true);
    const el = slotRef.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry?.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { rootMargin: "0px", threshold: 0.05 }
    );
    observer.observe(el);
    return () => { resize.disconnect(); observer.disconnect(); };
  }, []);

  function choose(next: Preference) {
    setPreference(next);
    try {
      if (next) localStorage.setItem(PREFERENCE_KEY, next);
      else localStorage.removeItem(PREFERENCE_KEY);
    } catch { /* Preference remains valid for this visit. */ }
  }

  const banner = width >= BANNERS.desktop.width
    ? BANNERS.desktop
    : width >= BANNERS.mobile.width ? BANNERS.mobile : null;

  return (
    <div
      ref={slotRef}
      className={`my-8 flex flex-col items-center justify-center text-center ${className}`}
      role="complementary"
      aria-label="Advertisement"
      data-ad-provider="adsterra"
    >
      {ready && preference === "decline" ? (
        <button type="button" onClick={() => choose(null)} className="text-xs text-slate-500 underline">
          Advertising preferences
        </button>
      ) : ready && preference === "allow" ? (
        <>
          <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-500">{label}</p>
          {banner && (
            <div style={{ width: banner.width, height: banner.height }} className="max-w-full overflow-hidden">
              {visible && (
                <iframe
                  title="Adsterra banner advertisement"
                  srcDoc={bannerDocument(banner)}
                  width={banner.width}
                  height={banner.height}
                  sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
                  referrerPolicy="strict-origin-when-cross-origin"
                  loading="lazy"
                  className="block border-0"
                />
              )}
            </div>
          )}
          <button type="button" onClick={() => choose("decline")} className="mt-2 text-xs text-slate-500 underline">
            Disable advertising
          </button>
        </>
      ) : (
        <div className="w-full max-w-2xl rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Optional advertising</p>
          <p className="mx-auto mt-1 max-w-lg text-xs leading-relaxed text-slate-500">
            Allow Adsterra banner ads on public content pages. The ad provider may receive your IP address
            and device information or use cookies. PDF tools remain free either way; advertising never runs
            on the file-processing pages. <Link href="/privacy-policy" className="underline">Privacy details</Link>.
          </p>
          {ready && <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => choose("allow")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium dark:border-slate-700">Allow advertising</button>
            <button type="button" onClick={() => choose("decline")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium dark:border-slate-700">No thanks</button>
          </div>}
        </div>
      )}
    </div>
  );
}
