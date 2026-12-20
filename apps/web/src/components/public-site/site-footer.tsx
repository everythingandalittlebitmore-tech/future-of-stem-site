import Link from "next/link";
import { SiteBrand } from "@/components/public-site/site-brand";
import { presentationHref } from "@/components/public-site/presentation-action";

const footerLinks = [
  { label: "Home", href: "/" },
  { label: "Find your campus", href: "/start" },
  { label: "Request a presentation", href: presentationHref() },
  { label: "Ask Future of STEM", href: "/ask" },
  { label: "STEM majors", href: "/stem-majors" },
  { label: "Student tools", href: "/tools" },
  { label: "Semester Setup", href: "/tools/semester-command-center" },
  { label: "Class resources", href: "/resources/classes" },
  { label: "Start a chapter", href: "/chapters/new" },
  { label: "Privacy", href: "/privacy" },
] as const;

const footerGroups = [
  { label: "Explore", links: footerLinks.slice(0, 5) },
  { label: "Build and support", links: footerLinks.slice(5) },
] as const;

export function SiteFooter({ majorsHref = "/stem-majors", campusName }: { majorsHref?: string; campusName?: string }) {
  return (
    <footer className="relative overflow-hidden border-t-2 border-fos-ink bg-fos-ink px-5 pb-[max(3rem,env(safe-area-inset-bottom))] pt-10 text-white md:px-8 md:py-12">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(131,215,207,0.09) 0 1px, transparent 1px 32px), repeating-linear-gradient(90deg, rgba(131,215,207,0.09) 0 1px, transparent 1px 32px)",
        }}
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.2fr_1fr] md:items-start">
        <div>
          <SiteBrand
            markClassName="h-11 w-[5.8rem] bg-white/95 ring-0"
            textClassName="font-heading text-base font-bold text-white"
            className="text-white"
          />
          <p className="mt-5 max-w-md text-sm leading-7 text-white/80">
            Future of STEM is a student-run club. College STEM students give free talks at high schools about choosing
            a major and getting ready for college, and build free tools anyone can use without an account.
          </p>
          <p className="fos-eyebrow mt-6 text-fos-mint-deep">Built by students, for students</p>
        </div>
        <nav aria-label="Footer" className="hidden grid-cols-2 gap-x-6 gap-y-3 md:grid">
          {footerLinks.map((item) => (
            <Link
              key={item.href}
              href={item.label === "STEM majors" ? majorsHref : item.href}
              className="w-fit border-b border-transparent py-1 text-sm font-semibold text-white/90 no-underline transition hover:border-fos-mint-deep hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Footer navigation" className="border-b border-white/15 md:hidden">
          {footerGroups.map((group) => (
            <details key={group.label} className="group border-t border-white/15">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-2 font-heading text-sm font-bold text-white marker:content-none">
                {group.label}
                <span className="text-xl font-normal transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <div className="grid gap-1 pb-3">
                {group.links.map((item) => (
                  <Link
                    key={item.href}
                    href={item.label === "STEM majors" ? majorsHref : item.href}
                    className="flex min-h-11 items-center text-sm font-semibold text-white/90 no-underline"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </details>
          ))}
        </nav>
      </div>
      <div className="relative mx-auto mt-10 flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-6">
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-white/75">
          {campusName ? `Future of STEM · ${campusName}` : "Future of STEM"}
        </p>
        <div className="flex h-2 w-32 overflow-hidden rounded-full" aria-hidden="true">
          <span className="flex-1 bg-[#006b63]" />
          <span className="flex-1 bg-[#83d7cf]" />
          <span className="flex-1 bg-[#d7a23a]" />
          <span className="flex-1 bg-[#d9001b]" />
        </div>
      </div>
    </footer>
  );
}
