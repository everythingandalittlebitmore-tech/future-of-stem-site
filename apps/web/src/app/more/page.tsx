import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";

const routes = [
  {
    href: "/",
    label: "Home",
    detail: "The club, the mission, and the people behind the desk.",
  },
  {
    href: "/start",
    label: "Find your campus",
    detail: "Open Clemson or request a chapter for your school.",
  },
  {
    href: "/ask",
    label: "Ask Future of STEM",
    detail: "Send one focused question to the Future of STEM team for review.",
  },
  {
    href: "/stem-majors",
    label: "STEM majors",
    detail: "Browse Clemson STEM programs and open current official sources.",
  },
  {
    href: "/tools",
    label: "Student tools",
    detail: "Choose a tool for semester planning, grades, or registration.",
  },
  {
    href: "/tools/semester-command-center",
    label: "Semester Command Center",
    detail: "Drop syllabi and screenshots in; get reviewed calendars and exports out.",
  },
  {
    href: "/resources/classes",
    label: "Class resources",
    detail: "Course guides, practice links, and official support resources by subject.",
  },
  {
    href: "/chapters/new",
    label: "Build your own chapter",
    detail: "Bring the Future of STEM question flow and planning tools to your school.",
  },
  {
    href: "/privacy",
    label: "Privacy",
    detail: "Browser-only tools, no accounts, and what that means for you.",
  },
] as const;

export default function MorePage() {
  return (
    <main className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader />

      <section className="relative flex-1 px-5 pb-12 pt-8 md:px-8 md:pt-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-64 fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl">
          <p className="fos-eyebrow text-fos-primary">Site index</p>
          <h1 className="fos-page-title mt-2">More</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-fos-ink/70">
            Browse the main Future of STEM pages in one list. If you are not sure where to go, start with your campus.
          </p>

          <ol className="mt-7 border-t-2 border-fos-ink">
            {routes.map((route, index) => (
              <li key={route.href}>
                <Link
                  href={route.href}
                  className="group grid min-h-11 grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3 border-b-2 border-fos-ink/15 py-4 no-underline transition hover:bg-white md:gap-6"
                >
                  <span className="font-mono text-[0.72rem] font-bold text-fos-ink/70">{String(index + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <span className="block font-heading text-xl font-extrabold text-fos-ink transition group-hover:text-fos-primary">
                      {route.label}
                    </span>
                    <span className="mt-0.5 block text-sm leading-6 text-fos-ink/70">{route.detail}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-fos-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
