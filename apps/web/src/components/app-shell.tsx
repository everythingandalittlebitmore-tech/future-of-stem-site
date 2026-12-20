"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  GraduationCap,
  Home,
  Menu,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const primaryNavItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/start", label: "Find College", icon: GraduationCap },
  { href: "/tools/semester-command-center", label: "Semester Command Center", icon: Sparkles },
  { href: "/resources/classes", label: "Class Resources", icon: BookOpen },
  { href: "/privacy", label: "Privacy", icon: ShieldCheck },
];

const supportNavItems = [
  { href: "/chapters/new", label: "Start a chapter", icon: Sparkles },
  { href: "/schools/clemson", label: "Clemson hub", icon: GraduationCap },
];

const mobileNavItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/start", label: "Start", icon: GraduationCap },
  { href: "/tools", label: "Tools", icon: Sparkles },
  { href: "/resources/classes", label: "Classes", icon: BookOpen },
  { href: "/more", label: "More", icon: Menu },
];

const moreRoutes = ["/more", "/setup/school", "/setup/semester", "/privacy", "/chapters/new"];

export function AppShell({
  children,
  sidePanel,
  className,
}: {
  children: React.ReactNode;
  sidePanel?: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const isMoreActive = moreRoutes.some(isActive);
  const layoutColumns = sidePanel
    ? "lg:grid-cols-[248px_minmax(0,1fr)_340px]"
    : "lg:grid-cols-[248px_minmax(0,1fr)]";

  return (
    <div className="min-h-dvh bg-[var(--fos-page)] text-foreground">
      <header className="sticky top-0 z-30 border-b-2 border-fos-ink/90 bg-background/95 backdrop-blur">
        <div className="h-1.5 bg-[linear-gradient(90deg,#006b63_0%,#83d7cf_30%,#d7a23a_55%,#d9001b_80%,#006b63_100%)]" aria-hidden="true" />
        <div className="flex h-16 items-center justify-between px-4 lg:px-6">
          <Link href="/" className="flex items-center gap-3 no-underline" aria-label="Future of STEM home">
            <Image
              src="/fos-logo-transparent.png"
              alt="Future of STEM"
              width={132}
              height={57}
              className="h-8 w-auto object-contain"
              priority
            />
            <div>
              <p className="font-heading text-sm font-bold leading-none">Future of STEM</p>
              <p className="mt-0.5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted-foreground">
                Semester Workspace
              </p>
            </div>
          </Link>
          <div className="hidden items-center gap-2 sm:flex">
            <Badge
              variant="outline"
              className="h-6 rounded-full border-fos-gold/60 bg-fos-gold/15 px-2.5 font-mono text-[0.64rem] font-bold uppercase tracking-[0.08em] text-foreground"
            >
              Clemson
            </Badge>
            <Badge
              variant="secondary"
              className="h-6 rounded-full px-2.5 font-mono text-[0.64rem] font-bold uppercase tracking-[0.08em]"
            >
              Fall 2026
            </Badge>
          </div>
          <Link
            href="/more"
            aria-current={isMoreActive ? "page" : undefined}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium no-underline sm:hidden",
              isMoreActive && "border-fos-primary bg-fos-primary text-fos-primary-foreground",
            )}
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
            More
          </Link>
        </div>
      </header>

      <div className={cn("grid min-h-[calc(100dvh-4rem)]", layoutColumns)}>
        <aside className="hidden border-r bg-sidebar/90 p-3 lg:block">
          <nav className="space-y-5">
            <div>
              <p className="fos-eyebrow px-3 pb-2 text-muted-foreground">
                Future of STEM
              </p>
              <div className="space-y-1">
                {primaryNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground no-underline hover:bg-sidebar-accent",
                        active && "bg-sidebar-accent text-sidebar-accent-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="fos-eyebrow px-3 pb-2 text-muted-foreground">
                Club growth
              </p>
              <div className="space-y-1">
                {supportNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground no-underline hover:bg-sidebar-accent",
                        active && "bg-sidebar-accent text-sidebar-accent-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </nav>
          <Separator className="my-4" />
          <p className="px-3 text-xs leading-5 text-muted-foreground">
            Browser-only public tools. No accounts, no database, no stored uploads, and no Clemson password collection.
          </p>
        </aside>

        <main className={cn("min-w-0 p-4 pb-24 lg:p-6", className)}>{children}</main>

        {sidePanel ? <aside className="hidden border-l bg-background/70 p-4 lg:block">{sidePanel}</aside> : null}
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 gap-1 border-t bg-background/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-md px-1 text-[11px] font-medium text-muted-foreground no-underline",
                active && "bg-fos-primary text-fos-primary-foreground",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
