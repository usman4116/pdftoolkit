import { generateToolMetadata } from "@/lib/seo/metadata";
import HomePageClient from "./HomePageClient";

export const metadata = generateToolMetadata(
  "Free Online PDF Tools — Compress, Merge, Convert & Edit",
  "Use PDFToolkit by AetherSync to compress, merge, split, edit, convert, OCR or sign PDFs for free. A complete online PDF toolkit with browser-based processing.",
  "/",
  ["free online PDF tools", "PDF Toolkit", "AetherSync", "compress PDF", "merge PDF", "PDF editor"]
);

export default function HomePage() {
  return <HomePageClient />;
}
