import Link from "next/link";
import { MinimalAskForm, type AskMajorOption } from "@/components/public-site/minimal-ask-form";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { schoolMajorDirectoryBySchool } from "@/content/school-major-directory";
import { getChapter, isChapterId } from "@/lib/public-site/chapters";
import { schoolParentHierarchy } from "@/lib/site-hierarchy";

const majorOptions: AskMajorOption[] = schoolMajorDirectoryBySchool.clemson.map(
  ({ id, officialName, college, summary }) => ({ id, name: officialName, affiliation: college, summary }),
);

export function MinimalAskPage({
  schoolSlug,
  initialMajor,
  reviewMode = false,
}: {
  schoolSlug?: string;
  initialMajor?: string;
  reviewMode?: boolean;
}) {
  // Ask is open for Clemson only. Another chapter gets an honest "not open yet" page;
  // anything else falls back to the Clemson form.
  const closedChapter = schoolSlug && isChapterId(schoolSlug) && schoolSlug !== "clemson" ? getChapter(schoolSlug) : null;
  const breadcrumbs = closedChapter
    ? schoolParentHierarchy(closedChapter.id, closedChapter.name)
    : schoolParentHierarchy("clemson", "Clemson");

  const matchedMajor = initialMajor
    ? majorOptions.find((major) => major.id === initialMajor || major.name.toLowerCase() === initialMajor.toLowerCase())
    : undefined;
  const initialQuestion = matchedMajor
    ? `I am exploring ${matchedMajor.name}. What should I know before choosing this major?`
    : "";

  const heading = closedChapter
    ? `Ask isn't open for ${closedChapter.name} yet.`
    : reviewMode
      ? "Tell us how it went."
      : "Ask a Clemson question.";
  const lead = closedChapter
    ? "Right now, Clemson students answer every question."
    : reviewMode
      ? "Rate the Future of STEM presentation in a few seconds. Written feedback and your email are optional."
      : "Ask a Clemson class, major, or student-life question. A Clemson student will reply by email.";

  return (
    <main className="flex min-h-screen flex-col bg-[#f7f4ec] text-fos-ink">
      <SiteHeader breadcrumbs={breadcrumbs} presentationChapter={closedChapter?.id} />

      <section
        className={`relative overflow-hidden border-b border-fos-ink/10 px-5 md:px-8 ${
          reviewMode ? "pb-4 pt-5 md:pb-6 md:pt-9" : "pb-8 pt-8 md:pb-10 md:pt-12"
        }`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(0,119,102,0.12),transparent_30%),radial-gradient(circle_at_86%_8%,rgba(238,175,40,0.15),transparent_25%)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <h1
              className={
                reviewMode
                  ? "text-3xl font-semibold leading-[1.02] tracking-[-0.05em] sm:text-5xl"
                  : "text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.05em] sm:text-6xl sm:leading-[0.98]"
              }
            >
              {heading}
            </h1>
            <p
              className={
                reviewMode
                  ? "mt-3 hidden max-w-2xl text-pretty text-sm leading-6 text-fos-ink/70 sm:block md:mt-4 md:text-base md:leading-7"
                  : "mt-4 max-w-2xl text-pretty text-lg leading-8 text-fos-ink/75"
              }
            >
              {lead}
            </p>
          </div>
        </div>
      </section>

      <section className={`flex-1 px-5 md:px-8 ${reviewMode ? "pb-12 pt-6 md:pb-16 md:pt-8" : "pb-14 pt-10 md:pb-20 md:pt-14"}`}>
        <div className="mx-auto max-w-6xl">
          {closedChapter ? (
            <div className="max-w-2xl border-t-2 border-fos-ink pt-8">
              <p className="text-base leading-7 text-fos-ink/80">
                You can still ask a Clemson student about a major, a class, or getting ready for college, or visit the{" "}
                {closedChapter.name} chapter page.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link
                  href="/ask?school=clemson"
                  className="inline-flex h-12 items-center justify-center border-2 border-fos-ink bg-fos-ink px-6 font-mono text-[0.75rem] font-bold uppercase tracking-[0.08em] text-white no-underline shadow-[4px_4px_0_#83d7cf] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#83d7cf]"
                >
                  Ask a Clemson question
                </Link>
                <Link href={closedChapter.href} className="inline-flex min-h-11 items-center font-semibold text-fos-primary underline underline-offset-4 hover:text-fos-ink">
                  {closedChapter.name} chapter
                </Link>
              </div>
            </div>
          ) : (
            <>
              {matchedMajor && !reviewMode ? (
                <p className="mb-6 max-w-2xl text-base leading-7 text-fos-ink/80">
                  You came from STEM majors, so we started a question about {matchedMajor.name}. Change it to anything you like.
                </p>
              ) : null}
              <MinimalAskForm
                key={reviewMode ? "review" : matchedMajor?.id ?? "general"}
                majors={majorOptions}
                initialMajorId={matchedMajor?.id}
                initialQuestion={initialQuestion}
                reviewMode={reviewMode}
              />
            </>
          )}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
