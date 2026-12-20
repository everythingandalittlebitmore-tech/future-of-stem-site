"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { ResponsiveBreadcrumbs } from "@/components/public-site/responsive-breadcrumbs";
import { SiteBrand } from "@/components/public-site/site-brand";
import type { SiteHierarchyLink } from "@/lib/site-hierarchy";
import { cn } from "@/lib/utils";

const programItems = [
  { label: "Find your campus", href: "/start", note: "Open campus tools and resources" },
  { label: "Clemson University", href: "/schools/clemson", note: "Available now" },
  { label: "Student tools", href: "/tools", note: "Grades, calendars, and registration" },
  { label: "Semester Setup", href: "/tools/semester-command-center", note: "Create your calendar and semester workbooks" },
  { label: "Start a chapter", href: "/chapters/new", note: "Bring FOS to your school" },
] as const;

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
  cta = { label: "Ask Future of STEM", href: "/ask" },
  breadcrumbs,
  className,
  majorsHref = "/stem-majors",
}: {
  cta?: { label: string; href: string };
  breadcrumbs?: readonly SiteHierarchyLink[];
  className?: string;
  majorsHref?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [programsOpen, setProgramsOpen] = useState(false);
  const programsRef = useRef<HTMLDivElement>(null);
  const programsButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!programsOpen) return;

    function onPointerDown(event: PointerEvent) {
      if (programsRef.current && !programsRef.current.contains(event.target as Node)) {
        setProgramsOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProgramsOpen(false);
        programsButtonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [programsOpen]);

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
          <div ref={programsRef} className="relative">
            <button
              ref={programsButtonRef}
              type="button"
              onClick={() => setProgramsOpen((value) => !value)}
              aria-expanded={programsOpen}
              className={cn(
                "flex min-h-11 items-center gap-1 rounded-full px-3.5 py-2 text-sm font-semibold text-fos-ink transition hover:bg-fos-mint/70",
                programsOpen && "bg-fos-ink text-fos-cream hover:bg-fos-ink",
              )}
            >
              Explore
              <ChevronDown className={cn("h-4 w-4 transition", programsOpen && "rotate-180")} aria-hidden="true" />
            </button>
            {programsOpen ? (
              <div className="absolute left-0 top-full mt-2 w-[21rem] border-2 border-fos-ink bg-fos-cream p-1.5 shadow-[6px_6px_0_rgba(22,33,31,0.18)]">
                <p className="fos-eyebrow border-b border-fos-ink/15 px-3.5 pb-2 pt-2 text-fos-primary">Explore</p>
                {programItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setProgramsOpen(false)}
                    className="block border-b border-fos-ink/8 px-3.5 py-2.5 no-underline last:border-b-0 hover:bg-fos-mint/60"
                  >
                    <span className="block font-heading text-sm font-bold text-fos-ink">{item.label}</span>
                    <span className="mt-0.5 block font-mono text-[0.64rem] font-bold uppercase tracking-[0.08em] text-fos-ink/70">
                      {item.note}
                    </span>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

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
          <p className="fos-eyebrow mt-4 border-t border-fos-ink/15 px-3 pt-3 text-fos-primary">Campus hubs</p>
          <div className="mt-1 grid gap-1">
            {programItems.filter((item) => item.href.startsWith("/schools/") || item.href === "/chapters/new").map((item) => (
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
