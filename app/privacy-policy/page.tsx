import React from "react";
import { ShieldCheck, Lock, EyeOff, Server } from "lucide-react";
import { generateToolMetadata } from "@/lib/seo/metadata";
import { AdSlot } from "@/components/layout/AdSlot";
import { AdPreferences } from "@/components/layout/AdPreferences";

export const metadata = generateToolMetadata(
  "Privacy Policy",
  "Learn how PDFToolkit protects your personal documents through client-side WebAssembly processing. We never store, log, or sell your files.",
  "/privacy-policy",
  ["privacy policy", "pdf privacy", "secure pdf processing"]
);

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <AdSlot slotId="privacy-top-banner" format="horizontal" />

      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Commitment to Security</span>
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Privacy Policy
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-xs text-slate-500 sm:text-sm dark:text-slate-400">
          Last Updated: December 2026. Your privacy is not an afterthought; it is the core design principle of PDFToolkit.
        </p>
      </div>

      <div className="mt-10 space-y-8 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Lock className="h-5 w-5 text-emerald-600" />
            <h2>1. Document Handling: Zero Cloud Storage</h2>
          </div>
          <p className="mt-3">
            The fundamental distinction between PDFToolkit and traditional file converters is our browser-first execution model:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>Client-Side Processing:</strong> All core PDF operations (compressing, editing, merging, splitting, OCR text recognition, watermarking, signing, rotating, cropping, page reorganizing, and image conversions) execute directly inside your device&apos;s browser using WebAssembly (Wasm) and HTML5 Canvas APIs.
            </li>
            <li>
              <strong>No Cloud Storage:</strong> Because files are processed in your device&apos;s local random-access memory (RAM), your files are not uploaded to, saved on, or retained by our servers.
            </li>
            <li>
              <strong>Immediate Memory Release:</strong> When you close your browser tab or click &quot;Reset&quot;, all document data is instantaneously purged from your device&apos;s volatile RAM.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <EyeOff className="h-5 w-5 text-red-600" />
            <h2>2. Information We Do NOT Collect</h2>
          </div>
          <p className="mt-3">
            We do not collect:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>The contents, text, images, or metadata of your uploaded PDF documents.</li>
            <li>Names, addresses, phone numbers, or credit card details (our service is 100% free with no registration).</li>
            <li>Account credentials or personal identities.</li>
          </ul>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Server className="h-5 w-5 text-amber-600" />
            <h2>3. Optional Third-Party Advertising &amp; Cookies</h2>
          </div>
          <p className="mt-3">
            PDFToolkit offers clearly labeled third-party sponsored links. Optional standard or native advertising, when enabled, appears only on our standalone public information guides after an explicit choice to allow advertising. No third-party advertising scripts load on PDF file-tool pages. Your PDF tools remain free if you decline. You may change your choice below.
          </p>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>Adsterra may receive network and device information (such as IP address, browser type,
              and page/referral information), and use cookies or similar technologies for ad delivery
              and measurement. See <a href="https://adsterra.com/cookies/" target="_blank" rel="noopener noreferrer" className="font-semibold text-red-600 underline">Adsterra's cookie policy</a>.</li>
            <li>Each public information guide is a separate full-document navigation with no file-upload or document-processing controls. PDFToolkit does not send your PDF documents to its advertising provider.</li>
            <li>Optional sponsored offers are clearly labeled external links and open a separate advertiser site only after you choose to click. They are not download controls, and
              the advertiser may receive network/device information if you choose to open its site.</li>
            <li>Your advertising choice is stored in a first-party preference cookie for up to 30 days. You can change it below or clear it through browser settings. A Global Privacy Control signal disables optional advertising. Google AdSense verification remains configured, but its
              ad-serving script is not active in this version.</li>
          </ul>
          <AdPreferences />
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            4. Compliance with GDPR and International Regulations
          </h2>
          <p className="mt-3">
            Local document processing and optional advertising are designed to minimize data collection. Advertising preferences can be withdrawn at any time.
          </p>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            5. Contact Us Regarding Privacy
          </h2>
          <p className="mt-3">
            If you have questions about this privacy statement, please contact us at:{" "}
            <a href="mailto:privacy@theaethersync.com" className="font-semibold text-red-600 underline">
              privacy@theaethersync.com
            </a>.
          </p>
        </section>
      </div>
    </div>
  );
}
