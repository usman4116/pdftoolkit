import type { ReactNode } from "react";
import { getToolByHref } from "@/lib/tools-data";
import { generateToolMetadata } from "@/lib/seo/metadata";
import { RelatedPdfGuides } from "@/components/common/RelatedPdfGuides";

const tool = getToolByHref("/pdf-compressor")!;
export const metadata = generateToolMetadata(
  "Compress PDF Online – Free PDF Compressor",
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
