import { ChapterDirectory } from "@/components/public-site/chapter-directory";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";

export default function StartPage() {
  return (
    <main className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader cta={{ label: "Ask Future of STEM", href: "/ask" }} />

      <section className="relative flex-1 overflow-hidden px-5 pb-10 pt-6 md:px-10 md:pb-12 md:pt-8">
        <div className="pointer-events-none absolute inset-0 fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />

        <div className="relative mx-auto max-w-7xl text-center">
          <p className="fos-eyebrow text-fos-primary">Future of STEM campuses</p>
          <h1 className="mt-1">
            <span className="fos-start-title block">Find your campus</span>
          </h1>
          <p className="mx-auto mt-3 max-w-3xl text-base leading-7 text-fos-ink/80 md:mt-4 md:text-lg md:leading-7">
            Choose a campus to see the tools, resources, and question form available there.
          </p>
        </div>

        <div className="relative">
          <ChapterDirectory />
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
