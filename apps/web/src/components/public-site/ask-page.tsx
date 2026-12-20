import Link from "next/link";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { MentorRequestForm } from "@/components/public-site/mentor-request-form";
import { stemTracks } from "@/lib/public-site/contact";
import { cn } from "@/lib/utils";

const schoolOptions = {
  clemson: { label: "Clemson", name: "Clemson University" },
  "penn-state": { label: "Penn State", name: "Penn State University" },
  "umass-lowell": { label: "UMass Lowell", name: "UMass Lowell" },
} as const;

type SchoolSlug = keyof typeof schoolOptions;

const afterSend = [
  {
    title: "Your question is sent",
    detail: "The routing fields help the team understand the subject, class, and deadline.",
  },
  {
    title: "The team reviews the context",
    detail: "A team member reviews what you shared. Peer guidance is not a substitute for official academic, safety, or financial advice.",
  },
  {
    title: "Check your email",
    detail: "If email delivery succeeds, the team can reply to the address you provided. The form creates no student account.",
  },
] as const;

export function AskPage({
  schoolSlug,
  initialMajor,
  initialTrack,
}: {
  schoolSlug?: string;
  initialMajor?: string;
  initialTrack?: string;
}) {
  const slug: SchoolSlug = (schoolSlug ?? "") in schoolOptions ? (schoolSlug as SchoolSlug) : "clemson";
  const school = schoolOptions[slug];
  const validatedTrack = (stemTracks as readonly string[]).includes(initialTrack ?? "")
    ? initialTrack
    : initialMajor
      ? "General STEM"
      : "Math";

  return (
    <main className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader cta={{ label: "Start here", href: "/start" }} />

      <section className="relative overflow-hidden border-b-2 border-fos-ink/90 bg-fos-cream px-5 pb-7 pt-8 md:px-8 md:pb-8 md:pt-10">
        <div className="pointer-events-none absolute inset-0 fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl gap-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:items-end">
          <div>
            <p className="fos-eyebrow text-fos-red">Advice desk · No account · Student-led</p>
            <h1 className="fos-page-title mt-3">Ask Future of STEM</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-fos-ink/80 md:text-lg">
              Send a question about a class, major, registration, or study plan at {school.name}. The Future of STEM
              team will review it and may reply or direct you to an official resource.
            </p>
          </div>
          <div>
            <p className="fos-eyebrow text-fos-ink/70">Asking for</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Choose your school">
              {(Object.keys(schoolOptions) as SchoolSlug[]).map((option) => (
                <Link
                  key={option}
                  href={`/ask?school=${option}`}
                  aria-current={option === slug ? "true" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center border-2 px-4 font-mono text-[0.72rem] font-bold uppercase tracking-[0.08em] no-underline transition",
                    option === slug
                      ? "border-fos-ink bg-fos-ink text-fos-cream shadow-[3px_3px_0_rgba(22,33,31,0.3)]"
                      : "border-fos-ink/40 bg-white text-fos-ink hover:border-fos-ink",
                  )}
                >
                  {schoolOptions[option].label}
                </Link>
              ))}
            </div>
            <p className="mt-3 text-sm leading-6 text-fos-ink/70">
              Somewhere else?{" "}
              <Link href="/chapters/new" className="font-semibold text-fos-primary underline underline-offset-4">
                Start a chapter
              </Link>{" "}
              to request a campus hub. You can still submit a general question while local leadership is being built.
            </p>
          </div>
        </div>
      </section>

      <section className="flex-1 px-5 py-8 md:px-8 md:py-10">
        <div className="mx-auto max-w-7xl">
          {initialMajor ? (
            <div
              className="mb-6 flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 border-2 border-fos-primary/35 bg-fos-primary/10 px-4 py-2"
              aria-label="Major Discovery context"
            >
              <span className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.08em] text-fos-primary">
                From Major Discovery
              </span>
              <span className="text-sm font-bold text-fos-ink">{initialMajor} at {school.label}</span>
            </div>
          ) : null}
          <MentorRequestForm
            schoolLabel={school.label}
            schoolName={school.name}
            defaultCourse={initialMajor ?? ""}
            defaultQuestion={initialMajor ? `I am exploring ${initialMajor}. What should I know before choosing this major?` : ""}
            defaultQuestionType={initialMajor ? "Major or career path" : "Professor or class tips"}
            defaultTrack={validatedTrack}
          />

          <div className="mt-14 border-t-2 border-fos-ink/15 pt-10">
            <p className="fos-eyebrow text-fos-primary">What happens after you send</p>
            <ol className="mt-6 grid gap-0 md:grid-cols-3 md:gap-6">
              {afterSend.map((step, index) => (
                <li key={step.title} className="border-b-2 border-fos-ink/10 py-5 md:border-b-0 md:py-0">
                  <div className="flex items-baseline gap-4">
                    <span className="fos-display-num text-fos-primary/40">{index + 1}</span>
                    <div>
                      <h2 className="text-lg font-extrabold leading-snug">{step.title}</h2>
                      <p className="mt-2 text-sm leading-6 text-fos-ink/70">{step.detail}</p>
                    </div>
                  </div>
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
