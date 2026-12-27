"use client";

import { useEffect, useState } from "react";

type Choice = "allow" | "decline" | null;
const KEY = "pdftoolkit-advertising-consent-v1";

export function AdPreferences() {
  const [choice, setChoice] = useState<Choice>(null);
  const [ready, setReady] = useState(false);
  const [gpc, setGpc] = useState(false);
  const [storageBlocked, setStorageBlocked] = useState(false);

  useEffect(() => {
    setGpc((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
    try {
      const saved = localStorage.getItem(KEY);
      setChoice(saved === "allow" || saved === "decline" ? saved : null);
    } catch { setStorageBlocked(true); }
    setReady(true);
  }, []);

  function choose(value: Exclude<Choice, null>) {
    try {
      localStorage.setItem(KEY, value);
      setChoice(value);
      window.dispatchEvent(new Event("pdftoolkit-ad-preference"));
    } catch { setStorageBlocked(true); }
  }

  return <section id="advertising-preferences" className="mt-5 scroll-mt-24 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
    <h3 className="text-sm font-semibold">Advertising preferences</h3>
    {ready && <>
      <p className="mt-2 text-xs" aria-live="polite">
        {gpc ? "Your browser has sent a global privacy preference; banner advertising is disabled."
          : storageBlocked ? "Your browser blocks local preference storage. You can manage cookies and tracking in your browser settings."
          : choice === "allow" ? "You have allowed banner advertising."
          : choice === "decline" ? "You have declined banner advertising."
          : "No explicit advertising preference is saved."}
      </p>
      {!gpc && !storageBlocked && <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => choose("allow")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700">Allow advertising</button>
        <button type="button" onClick={() => choose("decline")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700">Decline advertising</button>
      </div>}
    </>}
  </section>;
}
