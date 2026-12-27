import type { ReactNode } from "react";
import { getToolByHref } from "@/lib/tools-data";
import { generateToolMetadata } from "@/lib/seo/metadata";
import { RelatedPdfGuides } from "@/components/common/RelatedPdfGuides";

const tool = getToolByHref("/pdf-to-jpg")!;
export const metadata = generateToolMetadata(
  "PDF to JPG – Convert PDF to Images",
  tool.seoDescription,
  tool.href,
  tool.keywords,
);

export default function ToolLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <RelatedPdfGuides toolHref={tool.href} />
    </>
  );
}
