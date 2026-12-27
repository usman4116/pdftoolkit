"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AD_FRAMES_APPROVED } from "@/lib/ad-approval";

interface AdSlotProps {
  slotId?: string;
  format?: "auto" | "horizontal" | "rectangle" | "vertical";
  className?: string;
  label?: string;
}

// Distinct, viewable placements on public content. No ads next to upload,
// document editing, or download controls; never reuse an ad unit on one page.
const CONTENT_PLACEMENTS: Record<string, Placement> = {
  "home-middle-banner": "horizontal",
  "home-bottom-banner": "rectangle",
  "blog-top-banner": "horizontal",
  "blog-bottom-banner": "rectangle",
  "blog-post-top-banner": "horizontal",
  "blog-post-content-banner": "rectangle",
  "about-top-banner": "horizontal",
  "site-left-rail": "left",
  "site-right-rail": "right",
  "tool-guide-banner": "rectangle",
  "native-sponsored": "native",
  "social-sponsored": "social",
  "popunder-sponsored": "popunder",
};

const SPONSORED_URL = "https://araplhn.org/4/4c4ed6894cec90d613a36083805411a0";
const PREFERENCE_KEY = "pdftoolkit-advertising-consent-v1";
const PREFERENCE_EVENT = "pdftoolkit-ad-preference";
type Placement = "horizontal" | "rectangle" | "left" | "right" | "native" | "social" | "popunder";
type Preference = "allow" | "decline" | null;

const BANNERS = {
  desktop: { width: 728, height: 90 },
  mobile: { width: 320, height: 50 },
  rectangle: { width: 300, height: 250 },
  left: { width: 160, height: 600 },
  right: { width: 160, height: 300 },
  native: { width: 720, height: 320 },
  social: { width: 300, height: 250 },
  popunder: { width: 300, height: 120 },
} as const;

let policyPromise: Promise<boolean> | undefined;
function getAutoDisplay(): Promise<boolean> {
  if (!policyPromise) {
    policyPromise = fetch("/api/ad-policy", { cache: "no-store" })
      .then(r => r.ok ? r.json() : null)
      .then(data => data?.autoDisplay === true)
      .catch(() => false);
  }
  return policyPromise;
}

export function AdSlot(props: AdSlotProps) {
  const placement = props.slotId && CONTENT_PLACEMENTS[props.slotId];
  if (!placement) return null;
  if (!AD_FRAMES_APPROVED) {
    if (!["home-bottom-banner", "blog-bottom-banner", "blog-post-content-banner", "tool-guide-banner"].includes(props.slotId || "")) return null;
    return <div className="mx-auto my-6 w-full max-w-md rounded-xl border border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-slate-800">
      <p className="font-medium uppercase tracking-wider">Sponsored offer</p>
      <p className="mt-1">Optional external advertiser link, unrelated to PDF downloads. The advertiser may collect device or network information when you visit.</p>
      <a href={SPONSORED_URL} target="_blank" rel="sponsored noopener noreferrer" referrerPolicy="no-referrer" className="mt-2 inline-block font-semibold text-red-700 underline underline-offset-2 dark:text-red-400">View sponsored offer (external site)</a>
    </div>;
  }
  return <ContentAd {...props} placement={placement} />;
}

function ContentAd({ slotId, placement, className = "", label = "Advertisement" }:
  AdSlotProps & { placement: Placement }) {
  const slotRef = useRef<HTMLDivElement>(null);
  const [preference, setPreference] = useState<Preference>(null);
  const [ready, setReady] = useState(false);
  const [autoDisplay, setAutoDisplay] = useState(false);
  const [privacySignal, setPrivacySignal] = useState(false);
  const [visible, setVisible] = useState(false);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    let alive = true;
    const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
    setPrivacySignal(gpc);
    function syncPreference() {
      try {
        const saved = localStorage.getItem(PREFERENCE_KEY);
        setPreference(saved === "allow" || saved === "decline" ? saved : null);
      } catch { /* Site still works without storage. */ }
    }
    syncPreference();
    window.addEventListener(PREFERENCE_EVENT, syncPreference);
    window.addEventListener("storage", syncPreference);
    getAutoDisplay().then(allowed => {
      if (alive) { setAutoDisplay(allowed && !gpc); setReady(true); }
    });
    const el = slotRef.current;
    const measure = () => setWidth(el?.clientWidth ?? 0);
    measure();
    const resize = new ResizeObserver(measure);
    if (el) resize.observe(el);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: "0px", threshold: 0.05 });
    if (el) observer.observe(el);
    return () => {
      alive = false;
      resize.disconnect(); observer.disconnect();
      window.removeEventListener(PREFERENCE_EVENT, syncPreference);
      window.removeEventListener("storage", syncPreference);
    };
  }, []);

  function choose(next: Preference) {
    setPreference(next);
    try {
      if (next) localStorage.setItem(PREFERENCE_KEY, next);
      else localStorage.removeItem(PREFERENCE_KEY);
      window.dispatchEvent(new Event(PREFERENCE_EVENT));
    } catch { /* Current component still respects the preference. */ }
  }

  const enabled = ready && !privacySignal && preference !== "decline" && (preference === "allow" || autoDisplay);
  const rail = placement === "left" || placement === "right";
  const special = placement === "native" || placement === "social" || placement === "popunder";
  const [opened, setOpened] = useState(false);
  const bannerType = special ? (width >= 280 ? placement : null) : rail || special ? (width >= 160 ? placement : null) : placement === "rectangle" ? (width >= 300 ? "rectangle" : null)
    : width >= 728 ? "desktop" : width >= 320 ? "mobile" : null;
  const banner = bannerType ? BANNERS[bannerType] : null;
  const showOffer = slotId === "home-bottom-banner" || slotId === "blog-post-content-banner" || slotId === "blog-bottom-banner" || slotId === "tool-guide-banner";

  return (
    <div ref={slotRef} className={`my-8 flex w-full min-w-0 flex-col items-center justify-center text-center ${className}`}
      role="complementary" aria-label="Advertisement" data-ad-provider="adsterra"
      data-ad-placement={placement}>
      {enabled ? (
        <>
          <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-500">{label}</p>
          {banner && <div style={{ width: Math.min(width, banner.width), height: banner.height }} className="max-w-full overflow-hidden">
            {placement === "popunder" && !opened ? <button type="button" onClick={() => setOpened(true)} className="rounded-lg border px-3 py-2 text-xs">Show sponsored offers (may open a new window)</button> : visible && <iframe
              title="Adsterra sponsored advertisement"
              src={`/api/ad-banner/${bannerType}`}
              width={Math.min(width, banner.width)}
              height={banner.height}
              sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="strict-origin-when-cross-origin"
              className="block border-0"
            />}
          </div>}
          <Link href="/privacy-policy#advertising-preferences" className="mt-2 text-[10px] text-slate-500 underline">Privacy &amp; ad settings</Link>
        </>
      ) : ready && (preference === "decline" || privacySignal) ? (
        !privacySignal && <Link href="/privacy-policy#advertising-preferences" className="text-xs text-slate-500 underline">Privacy &amp; ad settings</Link>
      ) : rail || special ? (
        ready && <Link href="/privacy-policy#advertising-preferences" className="text-xs text-slate-500 underline">Advertising preferences</Link>
      ) : (
        <div className="w-full max-w-2xl rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Advertisement</p>
          {ready && <>
            <p className="mx-auto mt-1 max-w-lg text-xs leading-relaxed text-slate-500">
              Allow Adsterra advertising on this site. The provider may receive IP and device
              information or use cookies. Your PDF tools remain free either way. <Link href="/privacy-policy" className="underline">Privacy details</Link>.
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => choose("allow")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium dark:border-slate-700">Allow advertising</button>
              <button type="button" onClick={() => choose("decline")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium dark:border-slate-700">No thanks</button>
            </div>
          </>}
        </div>
      )}
      {showOffer && enabled && <div className="mt-5 w-full max-w-md rounded-xl border border-slate-200 p-4 text-xs text-slate-500 dark:border-slate-800">
        <p className="font-medium uppercase tracking-wider">Sponsored offer</p>
        <p className="mt-1">An optional external advertiser link, unrelated to PDF downloads. The advertiser may collect device or network information when you visit.</p>
        <a href={SPONSORED_URL} target="_blank" rel="sponsored noopener noreferrer" referrerPolicy="no-referrer"
          className="mt-2 inline-block font-semibold text-red-700 underline underline-offset-2 dark:text-red-400">View sponsored offer (external site)</a>
      </div>}
    </div>
  );
}
