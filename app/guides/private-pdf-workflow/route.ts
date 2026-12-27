import { renderGuide, updateGuideConsent, type PublicAdGuide } from "@/lib/public-ad-guide";

export const dynamic = "force-dynamic";

const guide: PublicAdGuide = {
  path: "/guides/private-pdf-workflow",
  title: "A Practical Guide to Private PDF Workflows | PDFToolkit",
  description: "Learn how to keep private documents on your device, review PDFs before sharing, choose the right file conversions, and check your finished output.",
  // Verbatim provider-issued direct-body tag. Do not add a custom iframe.
  tag: '<script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/2b20fc20c2daa4f498bcafb77c4cffa2"></script><div id="container-2b20fc20c2daa4f498bcafb77c4cffa2"></div>',
  article: `<p class="eyebrow">PDFToolkit Guide · Document privacy</p>
<h1>A practical guide to private PDF workflows</h1>
<p>Everyday PDFs can contain identity documents, receipts, school records or personal correspondence. Before compressing, combining, or sending such files, decide what needs to be shared and what should remain private. The checklist below helps you prepare the smallest useful copy of a document without losing track of the original.</p>
<h2>1. Begin with a working copy</h2>
<p>Keep the original document unchanged until the edited copy is checked. Use a descriptive filename for the new version, such as <em>application-final.pdf</em>, and avoid putting identifying numbers into filenames that may appear in an email or shared folder.</p>
<h2>2. Select a tool that matches the task</h2>
<ul>
<li>If you only need a smaller attachment, use the <a href="/pdf-compressor">PDF compressor</a>. Review text readability and image quality against the upload limit.</li>
<li>To include selected pages rather than an entire document, use <a href="/pdf-split">Split PDF</a> or <a href="/pdf-pages">Organize PDF Pages</a>. Confirm that remaining pages are in the intended order.</li>
<li>When combining several related documents, use <a href="/pdf-merge">Merge PDF</a>. Review the combined sequence, particularly pages that can look similar in thumbnail previews.</li>
<li>For scanned documents, <a href="/pdf-ocr">PDF OCR</a> may make text searchable. Review recognized text for errors, especially names, numbers, or handwriting.</li>
</ul>
<h2>3. Review what the final file contains</h2>
<p>Open the downloaded output in your PDF viewer and check all pages. Cropping the visible page or drawing an opaque shape over information is not the same as securely removing document data. Do not rely on visual concealment to redact confidential information. If actual redaction is required, use an appropriate redaction workflow that removes the underlying content and inspect the result.</p>
<h2>4. Share only the version you intended</h2>
<p>Check the file size, page count, recipient and file name before sending. If you use password protection, share the password through a separate trusted channel. A password is not a replacement for knowing who will receive or store the file.</p>
<h2>5. Know the difference between a guide and a document tool</h2>
<p>PDFToolkit’s file-tool pages process documents in your browser. This educational guide is a separate page without file inputs or document processing. We do not provide upload or download controls here, and optional advertising, if enabled, is limited to this guide. Any advertisements are separate from the instructions above.</p>
<p><a href="/">Return to all PDF tools</a> · <a href="/privacy-policy">Review PDFToolkit’s privacy policy</a></p>
`,
};

export function GET(request: Request) { return renderGuide(request, guide); }
export function POST(request: Request) { return updateGuideConsent(request, guide); }
