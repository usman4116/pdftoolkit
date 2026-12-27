import Link from "next/link";
import { BLOG_POSTS } from "@/lib/blog-data";

export function RelatedPdfGuides({ toolHref }: { toolHref: string }) {
  const guides = BLOG_POSTS.filter((post) => post.relatedToolHref === toolHref);
  if (!guides.length) return null;

  return (
    <section aria-label="Related PDF guides" className="mx-auto max-w-4xl px-4 pb-12 sm:px-6 lg:px-8">
      <h2 className="text-base font-bold text-slate-900 dark:text-white">Related PDF Guides</h2>
      <ul className="mt-3 space-y-2">
        {guides.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`} className="text-sm font-semibold text-red-600 hover:underline dark:text-red-400">
              {post.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
