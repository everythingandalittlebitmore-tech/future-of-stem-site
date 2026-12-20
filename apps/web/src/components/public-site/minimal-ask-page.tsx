import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MinimalAskForm, type AskMajorOption } from "@/components/public-site/minimal-ask-form";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { schoolMajorDirectoryBySchool } from "@/content/school-major-directory";
import { schoolParentHierarchy } from "@/lib/site-hierarchy";

const campuses = {
  clemson: { label: "Clemson", name: "Clemson University", active: true },
  "penn-state": { label: "Penn State", name: "Penn State University", active: false },
  "umass-lowell": { label: "UMass Lowell", name: "UMass Lowell", active: false },
} as const;

type CampusSlug = keyof typeof campuses;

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
  const slug: CampusSlug = (schoolSlug ?? "") in campuses ? (schoolSlug as CampusSlug) : "clemson";
  const campus = campuses[slug];
  const matchedMajor = initialMajor
    ? majorOptions.find((major) => major.id === initialMajor || major.name.toLowerCase() === initialMajor.toLowerCase())
    : undefined;
  const initialQuestion = matchedMajor
    ? `I am exploring ${matchedMajor.name}. What should I know before choosing this major?`
    : "";

  return (
    <main className="flex min-h-screen flex-col bg-[#f7f4ec] text-fos-ink">
      <SiteHeader
        breadcrumbs={schoolParentHierarchy(slug, campus.label)}
        cta={{ label: "Start here", href: "/start" }}
      />

      <section
        className={`relative overflow-hidden border-b border-fos-ink/10 px-5 md:px-8 ${
          reviewMode ? "pb-3 pt-5 md:pb-5 md:pt-9" : "pb-5 pt-7 md:pb-7 md:pt-10"
        }`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(0,119,102,0.12),transparent_30%),radial-gradient(circle_at_86%_8%,rgba(238,175,40,0.15),transparent_25%)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-fos-primary">Future of STEM / Clemson Ask Desk</p>
            <h1
              className={
                reviewMode
                  ? "mt-3 text-3xl font-semibold leading-[1.02] tracking-[-0.05em] sm:mt-4 sm:text-5xl"
                  : "mt-3 text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.05em] sm:text-6xl sm:leading-[0.98]"
              }
            >
              {campus.active ? (reviewMode ? "Tell us how it went." : "Ask a Clemson question.") : `${campus.label} is coming soon.`}
            </h1>
            <p
              className={
                reviewMode
                  ? "mt-3 hidden max-w-2xl text-pretty text-sm leading-6 text-fos-ink/70 sm:block md:mt-4 md:text-base md:leading-7"
                  : "mt-4 max-w-2xl text-pretty text-base leading-7 text-fos-ink/70"
              }
            >
              {campus.active
                ? reviewMode
                  ? "Rate the Future of STEM presentation in a few seconds. Written feedback and your email are optional."
                  : "Ask a Clemson class, major, or student-life question. The Future of STEM Clemson team can reply by email."
                : `The Ask Desk for ${campus.name} remains a development preview. Clemson is the only campus accepting questions.`}
            </p>
          </div>
        </div>
      </section>

      <section className="flex-1 px-5 pb-10 pt-5 md:px-8 md:pb-14 md:pt-7">
        <div className="mx-auto max-w-6xl">
          {campus.active ? (
            <>
              {matchedMajor ? (
                <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-fos-primary/20 bg-white px-4 py-3 text-sm">
                  <span className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.12em] text-fos-primary">From Major Discovery</span>
                  <span className="font-semibold">{matchedMajor.name}</span>
                </div>
              ) : null}
              <MinimalAskForm
                key={reviewMode ? "review" : matchedMajor?.id ?? "general"}
                majors={majorOptions}
                initialMajorId={matchedMajor?.id}
                initialQuestion={initialQuestion}
                reviewMode={reviewMode}
              />
            </>
          ) : (
            <div className="rounded-[2rem] border border-fos-ink/12 bg-white p-7 shadow-[0_30px_90px_-60px_rgba(18,35,31,0.6)] sm:p-10">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-fos-gold">Development preview</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em]">The form is not open for {campus.label} yet.</h2>
              <p className="mt-4 max-w-2xl leading-7 text-fos-ink/65">Questions are enabled only where a shared inbox and response process are configured.</p>
              <Link href="/ask?school=clemson" className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl bg-fos-ink px-5 text-sm font-bold text-white no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary focus-visible:ring-offset-2">
                View Clemson Ask Desk <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
