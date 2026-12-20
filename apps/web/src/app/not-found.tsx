import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";

const escapeRoutes = [
  { href: "/", label: "Go home", detail: "Return to the Future of STEM homepage." },
  { href: "/start", label: "Find your campus", detail: "Open Clemson or request a chapter for your school." },
  { href: "/ask", label: "Ask Future of STEM", detail: "Send a focused question to the Future of STEM team." },
] as const;

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader />

      <section className="relative flex flex-1 items-center px-5 py-16 md:px-8">
        <div className="pointer-events-none absolute inset-0 fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-4xl">
          <p className="fos-eyebrow text-fos-red">Page not found</p>
          <h1 className="fos-display-xl mt-4 text-fos-primary/25">404</h1>
          <h2 className="mt-4 max-w-xl text-3xl font-extrabold md:text-4xl">
            We can&rsquo;t find that page.
          </h2>
          <p className="mt-3 max-w-xl text-base leading-7 text-fos-ink/70">
            The link may be old, or the page may have moved. Choose another place to continue.
          </p>

          <div className="mt-8 border-t-2 border-fos-ink">
            {escapeRoutes.map((route, index) => (
              <Link
                key={route.href}
                href={route.href}
                className="group grid min-h-11 grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3 border-b-2 border-fos-ink/15 py-4 no-underline transition hover:bg-white"
              >
                <span className="font-mono text-[0.72rem] font-bold text-fos-ink/70">{String(index + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block font-heading text-lg font-extrabold text-fos-ink transition group-hover:text-fos-primary">
                    {route.label}
                  </span>
                  <span className="block text-sm text-fos-ink/70">{route.detail}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-fos-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
