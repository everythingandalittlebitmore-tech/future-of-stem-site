import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { SiteHierarchyLink } from "@/lib/site-hierarchy";

export function ResponsiveBreadcrumbs({ items }: { items: readonly SiteHierarchyLink[] }) {
  const parent = items[items.length - 1];
  if (!parent) return null;

  return (
    <nav aria-label="Breadcrumb" className="border-b border-fos-ink/10 bg-fos-cream/75 text-fos-ink">
      <div className="mx-auto max-w-7xl pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] lg:px-8">
        <Link
          href={parent.href}
          aria-label={`Back to ${parent.label}`}
          className="inline-flex min-h-11 items-center gap-1.5 py-2 font-mono text-xs font-bold uppercase tracking-[0.06em] text-fos-primary no-underline underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary focus-visible:ring-offset-2 lg:hidden"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>{parent.label}</span>
        </Link>

        <ol className="hidden min-h-11 items-center gap-1 font-mono text-xs font-bold uppercase tracking-[0.05em] lg:flex">
          {items.map((item, index) => (
            <li key={item.href} className="flex items-center gap-1">
              {index > 0 ? <ChevronRight className="h-3.5 w-3.5 text-fos-ink/40" aria-hidden="true" /> : null}
              <Link href={item.href} className="inline-flex min-h-11 items-center px-1.5 text-fos-primary no-underline underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary focus-visible:ring-offset-2">
                {item.label}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
