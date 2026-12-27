import type { Metadata } from "next";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://pdftoolkit.theaethersync.com").replace(/\/+$/, "");
export const PARENT_SITE_URL = "https://www.theaethersync.com/";
export const PUBLISHER_ID = `${SITE_URL}/#publisher`;
export const SITE_NAME = "PDFToolkit";
export const SITE_TAGLINE = "Free Online PDF Tools";

// Google AdSense publisher ID. Public by design (also appears in /ads.txt and
// page source). Env var overrides it for staging/preview deployments.
export const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-4249754865999702";

// Modest site-level terminology; each tool supplies its own intent-specific terms.
export const GLOBAL_PDF_KEYWORDS = ["free online PDF tools", "PDFToolkit", "PDF Toolkit", "AetherSync PDF Toolkit"];

export function generateToolMetadata(
  title: string,
  description: string,
  path: string,
  keywords: string[] = []
): Metadata {
  const url = `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  return {
    title: { absolute: `${title} | ${SITE_NAME}` },
    description,
    keywords: Array.from(new Set([...keywords, SITE_NAME])),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export function generateWebApplicationJsonLd(
  name: string,
  description: string,
  path: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${name} — ${SITE_NAME}`,
    description,
    url: `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`,
    applicationCategory: "BusinessApplication",
    publisher: { "@id": PUBLISHER_ID },
    operatingSystem: "All (Browser-based)",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    browserRequirements: "Requires modern web browser with HTML5 and WebAssembly support",
  };
}

export function generateFaqJsonLd(faqs: { question: string; answer: string }[]) {
  if (!faqs || faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function generateBreadcrumbJsonLd(items: { name: string; item: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((crumb, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.item.startsWith("/") ? crumb.item : `/${crumb.item}`}`,
    })),
  };
}

/**
 * SiteNavigationElement schema — signals the primary navigation targets to
 * Google. This is one of the structured-data signals that improves the chance
 * of Google generating Sitelinks under the brand result. Sitelinks remain
 * fully algorithmic; this markup helps Google understand the site hierarchy
 * but does not guarantee them.
 */
export function generateSiteNavigationJsonLd(
  links: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${SITE_NAME} Navigation`,
    itemListElement: links.map((link, idx) => ({
      "@type": "SiteNavigationElement",
      position: idx + 1,
      name: link.name,
      url: `${SITE_URL}${link.path.startsWith("/") ? link.path : `/${link.path}`}`,
    })),
  };
}
