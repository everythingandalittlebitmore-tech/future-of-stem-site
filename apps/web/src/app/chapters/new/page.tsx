import { ChapterRequestForm } from "@/components/public-site/chapter-request-form";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { hierarchyForPath } from "@/lib/site-hierarchy";

export default function NewChapterPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#f7f4ec] text-fos-ink">
      <SiteHeader
        breadcrumbs={hierarchyForPath("/chapters/new")}
        cta={{ label: "Start a chapter", href: "#chapter-form" }}
      />

      <section className="relative overflow-hidden border-b border-fos-ink/10 px-5 pb-5 pt-7 md:px-8 md:pb-7 md:pt-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(0,119,102,0.12),transparent_30%),radial-gradient(circle_at_86%_8%,rgba(238,175,40,0.15),transparent_25%)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-fos-primary">Future of STEM / Chapter Request</p>
          <h1 className="mt-3 text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.05em] sm:text-6xl sm:leading-[0.98]">
            Build Your Own Chapter
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-base leading-7 text-fos-ink/70">
            Request a Future of STEM chapter for your school, and the team can follow up by email.
          </p>
        </div>
      </section>

      <section id="chapter-form" className="flex-1 px-5 pb-10 pt-5 md:px-8 md:pb-14 md:pt-7">
        <div className="mx-auto max-w-6xl">
          <ChapterRequestForm />
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}