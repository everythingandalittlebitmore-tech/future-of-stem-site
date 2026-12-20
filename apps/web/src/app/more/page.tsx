import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";

const routes = [
  { href: "/", label: "Home", detail: "What Future of STEM is, our chapters and the founders." },
  { href: "/start", label: "Find your campus", detail: "Find the chapter at Clemson, MCPHS Boston, UMass Lowell or CU Boulder." },
  { href: "/presentations", label: "Request a presentation", detail: "A free talk for your high school class: about 30 minutes, plus about 15 minutes of questions." },
  { href: "/ask", label: "Ask Future of STEM", detail: "Ask a Clemson student about a major, a class or getting ready for college." },
  { href: "/stem-majors", label: "STEM majors", detail: "Browse STEM majors at Clemson and UMass Lowell, with official sources." },
  { href: "/tools", label: "Student tools", detail: "Semester Setup, plus previews of Grade Planner and Registration Planner." },
  { href: "/tools/semester-command-center", label: "Semester Setup", detail: "Make a class calendar, combined syllabus and grade calculator with ChatGPT." },
  { href: "/resources/classes", label: "Class resources", detail: "Official and open learning resources for common Clemson courses." },
  { href: "/chapters/new", label: "Start a chapter", detail: "Bring Future of STEM's talks and tools to your college." },
  { href: "/privacy", label: "Privacy", detail: "What our tools and forms do with your information, and photo credits." },
] as const;

export default function MorePage() {
  return (
    <main className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader />

      <section className="relative flex-1 px-5 pb-12 pt-8 md:px-8 md:pt-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-64 fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl">
          <h1 className="fos-page-title">More</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-fos-ink/70">
            Every main Future of STEM page in one list. If you&apos;re not sure where to go, start with your campus.
          </p>

          <ul className="m-0 mt-7 list-none border-t-2 border-fos-ink p-0">
            {routes.map((route) => (
              <li key={route.href}>
                <Link
                  href={route.href}
                  className="group grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-center gap-6 border-b border-fos-ink/20 py-4 no-underline"
                >
                  <span className="min-w-0">
                    <span className="block font-heading text-xl font-extrabold text-fos-ink transition group-hover:text-fos-primary">
                      {route.label}
                    </span>
                    <span className="mt-0.5 block text-sm leading-6 text-fos-ink/70">{route.detail}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-fos-primary transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
