import { renderGuide, updateGuideConsent, type PublicAdGuide } from "@/lib/public-ad-guide";

export const dynamic = "force-dynamic";

const guide: PublicAdGuide = {
  path: "/guides/pdf-upload-checklist",
  title: "PDF Upload Checklist: File Size, Format & Readability | PDFToolkit",
  description: "Prepare a PDF for an application portal or email: check file type, page order, size limits, clarity, and the final file before submitting.",
  // Exact provider-issued standard banner. Provider's script may create its
  // own iframe; this site never wraps the code in an additional iframe.
  tag: "<script> atOptions = { 'key' : '43bfdec361583e938f09a6c489ba4d32', 'format' : 'iframe', 'height' : 250, 'width' : 300, 'params' : {} }; </script> <script data-cfasync=\"false\" src=\"https://bauval.org/22/43bfdec361583e938f09a6c489ba4d32\"></script>",
  article: `<p class="eyebrow">PDFToolkit Guide · Document preparation</p>
<h1>PDF upload checklist: get your file ready before submitting</h1>
<p>Uploading a document to an application portal can fail for simple reasons: the file exceeds the permitted size, pages are in the wrong order, or the portal accepts a different format. Before you submit, follow this short checklist to reduce last-minute problems without repeatedly converting the same document.</p>
<h2>1. Check the receiving site's requirements first</h2>
<p>Look at its published instructions for file type, maximum file size, number of attachments, and whether a signed or scanned document is required. Different schools, employers, or government portals may have different limits; there is no universal PDF upload requirement. A portal may express its limit in KB or MB, and may count those units differently.</p>
<h2>2. Prepare one clean working copy</h2>
<ul><li>If the source is an image, and the portal accepts PDF, use <a href="/jpg-to-pdf">JPG to PDF</a> to assemble the pages. Keep the original photos or scan until the submission is complete.</li>
<li>If there are several PDF documents that the receiving site wants as one attachment, use <a href="/pdf-merge">Merge PDF</a>. Combine them in the same order listed by the portal.</li>
<li>If only certain pages are needed, use <a href="/pdf-split">Split PDF</a> or <a href="/pdf-pages">Organize PDF Pages</a>. Check that the selected pages are the correct versions.</li></ul>
<h2>3. Meet the size limit without sacrificing important details</h2>
<p>For a large scan or image-heavy document, use the <a href="/pdf-compressor">PDF compressor</a> and choose a target below the published maximum, leaving a little room for differences in file-size measurement. The best settings depend on the source document. If text becomes hard to read, try higher image quality or scan fewer unnecessary pages instead of compressing repeatedly.</p>
<h2>4. Open and inspect your output</h2>
<p>Check each page for clipped margins, correct orientation and readable text. If a photo appears sideways, use <a href="/pdf-rotate">Rotate PDF</a>. Confirm the exact downloaded file size in your device's file manager. An extension such as .pdf alone does not guarantee that a damaged file can be opened, so test the output in a PDF viewer.</p>
<h2>5. Make the final submission deliberate</h2>
<p>Use a clear filename and make sure you have selected the new version, not an earlier working copy. Recheck the recipient or portal address before sending a document that includes personal information. Keep any submission confirmation and your original files until you know the process is finished.</p>
<p>For handling confidential files, see our <a href="/guides/private-pdf-workflow">private PDF workflow guide</a>. <a href="/">Return to the PDF tools</a>.</p>`,
};

export function GET(request: Request) { return renderGuide(request, guide); }
export function POST(request: Request) { return updateGuideConsent(request, guide); }
