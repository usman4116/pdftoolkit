"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AdSlot } from "./AdSlot";
import { AD_FRAMES_APPROVED } from "@/lib/ad-approval";
import { TOOLS } from "@/lib/tools-data";

const toolPaths = new Set(TOOLS.map(tool => tool.href));
export function AdRailLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const sensitive = pathname === "/bank-statement-to-csv" || pathname === "/pdf-extract-tables";
  if (sensitive) return <main className="flex-1 min-w-0">{children}</main>;
  const hasRails = pathname === "/" || pathname === "/about" || pathname === "/blog" ||
    pathname.startsWith("/blog/") || toolPaths.has(pathname);
  if (!AD_FRAMES_APPROVED || !hasRails) return <main className="flex-1 min-w-0">{children}</main>;
  return (
    <div className="mx-auto w-full flex-1 min-w-0 min-[1536px]:grid min-[1536px]:max-w-[1800px] min-[1536px]:grid-cols-[160px_minmax(0,1fr)_160px] min-[1536px]:gap-4 min-[1536px]:px-4">
      <aside className="hidden min-[1536px]:block pt-6" aria-label="Left advertisement">
        <AdSlot slotId="site-left-rail" />
      </aside>
      <main className="min-w-0 max-w-full">{children}
        <div className="mx-auto max-w-5xl px-2 pb-6">
          <AdSlot slotId="native-sponsored" />
          <AdSlot slotId="social-sponsored" />
          <AdSlot slotId="popunder-sponsored" />
        </div>
      </main>
      <aside className="hidden min-[1536px]:block pt-6" aria-label="Right advertisement">
        <AdSlot slotId="site-right-rail" />
      </aside>
    </div>
  );
}
