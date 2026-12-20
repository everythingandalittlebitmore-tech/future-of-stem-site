"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { ResponsiveBreadcrumbs } from "@/components/public-site/responsive-breadcrumbs";
import { SiteBrand } from "@/components/public-site/site-brand";
import type { SiteHierarchyLink } from "@/lib/site-hierarchy";
import { presentationHref } from "@/components/public-site/presentation-action";
import { chapters, type ChapterId } from "@/lib/public-site/chapters";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Campuses", href: "/start", match: ["/start", "/schools", "/chapters"] },
  { label: "Ask", href: "/ask", match: ["/ask", "/mentor-prompt"] },
  { label: "Majors", href: "/stem-majors", match: ["/stem-majors"] },
  { label: "Tools", href: "/tools/semester-command-center", match: ["/tools"] },
  { label: "Classes", href: "/resources/classes", match: ["/resources"] },
  { label: "More", href: "/more", match: ["/more", "/privacy"] },
] as const;

function isSectionActive(pathname: string, matches: readonly string[]) {
  return matches.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function SiteHeader({
  presentationChapter,
  breadcrumbs,
  className,
  majorsHref = "/stem-majors",
}: {
  /** On a chapter page, the header's request button drafts a request to that chapter. */
  presentationChapter?: ChapterId;
  breadcrumbs?: readonly SiteHierarchyLink[];
  className?: string;
  majorsHref?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const cta = { label: "Request a presentation", href: presentationHref(presentationChapter) };

  return (
    <>
    <header className={cn("sticky top-0 z-40 border-b-2 border-fos-ink/90 bg-fos-cream/95 pt-[env(safe-area-inset-top)] backdrop-blur", className)}>
      <div className="h-1.5 bg-[linear-gradient(90deg,#006b63_0%,#83d7cf_30%,#d7a23a_55%,#d9001b_80%,#006b63_100%)]" aria-hidden="true" />
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3 px-4 lg:h-16 lg:px-8">
        <SiteBrand
          markClassName="h-10 w-[5.4rem] bg-transparent ring-0"
          textClassName="hidden font-heading text-[0.95rem] font-bold sm:inline"
          className="shrink-0"
        />

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active = isSectionActive(pathname, item.match);
            const href = item.label === "Majors" ? majorsHref : item.href;
            return (
              <Link
                key={item.href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center rounded-full px-3.5 py-2 text-sm font-semibold text-fos-ink no-underline transition hover:bg-fos-mint/70",
                  active && "bg-fos-ink text-fos-cream hover:bg-fos-ink hover:text-fos-cream",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={cta.href}
            className="hidden h-11 items-center justify-center gap-1.5 border-2 border-fos-ink bg-white px-4 font-mono text-[0.72rem] font-bold uppercase tracking-[0.08em] text-fos-ink no-underline shadow-[3px_3px_0_rgba(22,33,31,0.85)] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0_rgba(22,33,31,0.85)] lg:inline-flex"
          >
            {cta.label}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="fos-mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex h-11 w-11 items-center justify-center border-2 border-fos-ink bg-fos-mint text-fos-ink transition hover:bg-fos-mint-deep lg:hidden"
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="fos-mobile-menu"
          aria-label="Mobile"
          className="max-h-[calc(100dvh-3.875rem-env(safe-area-inset-top))] overflow-y-auto overscroll-contain border-t-2 border-fos-ink/90 bg-fos-cream px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden"
        >
          <Link
            href={cta.href}
            onClick={() => setOpen(false)}
            className="mb-3 flex min-h-12 items-center justify-between border-2 border-fos-ink bg-white px-4 font-mono text-xs font-bold uppercase tracking-[0.08em] text-fos-ink no-underline shadow-[3px_3px_0_rgba(22,33,31,0.85)]"
          >
            {cta.label}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <div className="grid gap-1">
            {[{ label: "Home", href: "/", match: ["/"] }, ...navItems].map((item) => {
              const active = item.href === "/" ? pathname === "/" : isSectionActive(pathname, item.match);
              const href = item.label === "Majors" ? majorsHref : item.href;
              return (
                <Link
                  key={item.href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center justify-between rounded-lg px-3 text-base font-semibold text-fos-ink no-underline transition hover:bg-fos-mint/70",
                    active && "bg-fos-ink text-fos-cream hover:bg-fos-ink",
                  )}
                >
                  {item.label}
                  <ArrowRight className="h-4 w-4 opacity-60" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
          <Link href="/tools" onClick={() => setOpen(false)}
            className="mt-2 flex min-h-11 items-center rounded-lg px-3 text-base font-semibold text-fos-ink no-underline transition hover:bg-fos-mint/70">
            All student tools
          </Link>
          <p className="fos-eyebrow mt-4 border-t border-fos-ink/15 px-3 pt-3 text-fos-primary">Chapters</p>
          <div className="mt-1 grid gap-1">
            {[...chapters.map((chapter) => ({ label: chapter.name, href: chapter.href })), { label: "Start a chapter", href: "/chapters/new" }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-base font-semibold text-fos-ink no-underline transition hover:bg-fos-mint/70"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
    {breadcrumbs ? <ResponsiveBreadcrumbs items={breadcrumbs} /> : null}
    </>
  );
}
