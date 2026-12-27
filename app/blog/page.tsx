import { generateToolMetadata } from "@/lib/seo/metadata";
import BlogIndexClient from "./BlogIndexClient";

export const metadata = generateToolMetadata(
  "PDF Guides & Tutorials",
  "Learn how to compress, merge, split, convert, edit and OCR PDF documents with practical step-by-step PDFToolkit guides.",
  "/blog",
  ["PDF guides", "PDF tutorials", "PDF tips"]
);

export default function BlogIndexPage() {
  return <BlogIndexClient />;
}
