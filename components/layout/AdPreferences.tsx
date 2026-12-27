"use client";

import { useEffect, useState } from "react";

type Choice = "allow" | "decline" | null;
type ConsentStatus = { choice: Choice; privacySignal: boolean; enabled: boolean };

const CHANGE_EVENT = "pdftoolkit-ad-consent-v2";

function useAdPreferences() {
  const [status, setStatus] = useState<ConsentStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [gpc, setGpc] = useState(false);

  useEffect(() => {
    let active = true;
    setGpc((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
    const refresh = () => {
      fetch("/api/ad-consent", { cache: "no-store" })
        .then((r) => { if (!r.ok) throw new Error("Consent unavailable"); return r.json(); })
        .then((data: ConsentStatus) => { if (active) { setStatus(data); setError(false); } })
        .catch(() => { if (active) setError(true); });
    };
    refresh();
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      active = false;
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  async function choose(choice: Exclude<Choice, null>) {
    if (busy || (choice === "allow" && (gpc || status?.privacySignal))) return;
    setBusy(true);
    setError(false);
    try {
      const r = await fetch("/api/ad-consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choice }),
        cache: "no-store",
      });
      if (!r.ok) throw new Error("Unable to save preference");
      setStatus(await r.json());
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch { setError(true); }
    finally { setBusy(false); }
  }

  return { status, busy, error, privacySignal: gpc || status?.privacySignal === true, choose };
}

const explanation = "Optional Adsterra advertisements on our public content guides may use cookies and receive browser, device, network and page information. No ad scripts run on PDF editing, upload or download pages. All PDF tools work whether you allow or decline.";

export function SiteAdConsent() {
  const { status, busy, error, privacySignal, choose } = useAdPreferences();
  if (status?.choice && !privacySignal && !error) return null;
  return (
    <section aria-label="Cookie and advertising choices" className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p>
          {privacySignal ? "Your browser privacy signal is active. Optional advertising is disabled." : explanation}
          {" "}<a href="/privacy-policy#advertising-preferences" className="underline underline-offset-2">Privacy and cookie settings</a>.
          {error && <span role="status"> Preference could not be saved; optional advertising remains off unless you have already agreed in this browser.</span>}
        </p>
        {!privacySignal && <div className="flex shrink-0 flex-wrap gap-2">
          <button disabled={!status || busy} onClick={() => choose("allow")} className="rounded-lg border border-slate-400 px-3 py-2 font-medium">Allow optional advertising</button>
          <button disabled={!status || busy} onClick={() => choose("decline")} className="rounded-lg border border-slate-400 px-3 py-2 font-medium">Decline optional advertising</button>
        </div>}
      </div>
    </section>
  );
}

export function AdPreferences() {
  const { status, busy, error, privacySignal, choose } = useAdPreferences();
  return (
    <section id="advertising-preferences" className="mt-5 scroll-mt-24 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
      <h3 className="text-sm font-semibold">Advertising preferences</h3>
      <p className="mt-2 text-xs">{explanation}</p>
      <p className="mt-2 text-xs" aria-live="polite">
        {privacySignal ? "Your browser privacy signal disables optional advertising."
          : error ? "Unable to save or read your preference."
          : !status ? "Checking advertising preference…"
          : status.choice === "allow" ? "You allowed optional advertising."
          : status.choice === "decline" ? "You declined optional advertising."
          : "No explicit advertising preference is saved."}
        {status && !status.enabled && " Direct advertising is currently paused."}
      </p>
      {!privacySignal && <div className="mt-3 flex flex-wrap gap-2">
        <button disabled={!status || busy} type="button" onClick={() => choose("allow")} className="rounded-lg border border-slate-400 px-3 py-2 text-xs">Allow optional advertising</button>
        <button disabled={!status || busy} type="button" onClick={() => choose("decline")} className="rounded-lg border border-slate-400 px-3 py-2 text-xs">Decline optional advertising</button>
      </div>}
    </section>
  );
}
