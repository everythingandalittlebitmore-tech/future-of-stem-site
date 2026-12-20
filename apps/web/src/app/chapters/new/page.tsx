import Link from "next/link";
import { ChapterRequestForm } from "@/components/public-site/chapter-request-form";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { chapters } from "@/lib/public-site/chapters";
import { hierarchyForPath } from "@/lib/site-hierarchy";

const steps = [
  "You send the form on this page.",
  "We reply by email to talk it through.",
  "We help you register the club at your school, share our materials, and get ready for your first school visit.",
] as const;

export default function NewChapterPage() {
  const chapterNames = chapters.map((chapter) => chapter.name);

  return (
    <main className="flex min-h-screen flex-col bg-[#f7f4ec] text-fos-ink">
      <SiteHeader breadcrumbs={hierarchyForPath("/chapters/new")} />

      <section className="relative overflow-hidden border-b border-fos-ink/10 px-5 pb-8 pt-8 md:px-8 md:pb-10 md:pt-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(0,119,102,0.12),transparent_30%),radial-gradient(circle_at_86%_8%,rgba(238,175,40,0.15),transparent_25%)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl">
          <h1 className="text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.05em] sm:text-6xl sm:leading-[0.98]">
            Build Your Own Chapter
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-lg leading-8 text-fos-ink/75">
            A chapter is a group of college STEM students who give free talks at nearby high schools. Tell us about
            your school and we&apos;ll reply by email.
          </p>
        </div>
      </section>

      <section id="chapter-form" className="flex-1 px-5 pb-14 pt-10 md:px-8 md:pb-20 md:pt-14">
        <div className="mx-auto grid max-w-6xl gap-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-20">
          <div className="lg:col-start-2 lg:row-start-1">
            <ChapterRequestForm />
          </div>

          <div className="lg:col-start-1 lg:row-start-1 lg:pt-8">
            <h2 className="text-2xl font-extrabold md:text-3xl">What a chapter does</h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-fos-ink/80">
              Members visit high schools near their college to give free, in-person talks about choosing a STEM major and
              getting ready for college. Each talk takes about 30 minutes, plus about 15 minutes of questions.
            </p>
            <p className="mt-4 max-w-xl text-base leading-7 text-fos-ink/80">
              There are chapters at {chapterNames.slice(0, -1).join(", ")} and {chapterNames.at(-1)}.{" "}
              <Link href="/start" className="font-semibold text-fos-primary underline underline-offset-4 hover:text-fos-ink">
                See all chapters
              </Link>
              .
            </p>

            <h2 className="mt-12 text-2xl font-extrabold md:text-3xl">What happens next</h2>
            <ol className="mt-5 grid gap-0 border-t-2 border-fos-ink p-0">
              {steps.map((step, index) => (
                <li key={step} className="grid list-none grid-cols-[2.5rem_minmax(0,1fr)] gap-3 border-b border-fos-ink/20 py-4">
                  <span className="font-heading text-2xl font-extrabold leading-7 text-fos-primary" aria-hidden="true">{index + 1}</span>
                  <span className="text-base leading-7 text-fos-ink/80">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
