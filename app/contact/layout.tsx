import type { ReactNode } from "react";
import { generateToolMetadata } from "@/lib/seo/metadata";

export const metadata = generateToolMetadata(
  "Contact & Support",
  "Get in touch with PDFToolkit about browser-based PDF tools, troubleshooting, feature suggestions and feedback.",
  "/contact",
  ["PDFToolkit support", "contact PDFToolkit"]
);

export default function ContactLayout({ children }: { children: ReactNode }) {
  return children;
}
