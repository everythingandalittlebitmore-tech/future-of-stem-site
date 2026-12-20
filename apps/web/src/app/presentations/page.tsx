import Image from "next/image";
import type { Metadata } from "next";
import { PresentationRequestForm } from "@/components/public-site/presentation-request-form";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { chapters, isChapterId } from "@/lib/public-site/chapters";
import { metadataFor } from "@/lib/site";
import { hierarchyForPath } from "@/lib/site-hierarchy";

export const metadata: Metadata = metadataFor("/presentations");

const facts = [
  { term: "Length", detail: "About 30 minutes, plus about 15 minutes of questions" },
  { term: "Cost", detail: "Free" },
  { term: "Where", detail: "In person, at your school" },
  { term: "Who it's for", detail: "High school students" },
  { term: "What we cover", detail: "How we chose a STEM major, what college classes are like, and how to study and ask for help" },
  { term: "What you'll need", detail: "A TV or projector" },
  { term: "What students keep", detail: "A take-home recap" },
  { term: "Notice", detail: "No fixed notice period" },
] as const;

const steps = [
  "You send the request below.",
  "The chapter emails you to agree on a date and the details. Nothing is booked until then.",
  "We visit your class.",
] as const;

export default async function PresentationsPage({ searchParams }: { searchParams: Promise<{ chapter?: string | string[] }> }) {
  const params = await searchParams;
  const requested = Array.isArray(params.chapter) ? params.chapter[0] : params.chapter;
  const initialChapter = requested && isChapterId(requested) ? requested : undefined;
  const chapterNames = chapters.map((chapter) => chapter.name);

  return (
    <main className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader breadcrumbs={hierarchyForPath("/presentations")} presentationChapter={initialChapter} />

      <section className="px-5 pb-12 pt-8 md:px-8 md:pb-16 md:pt-12">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-14">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.02] md:text-6xl">Request a presentation</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-fos-ink/80">
              College STEM students visit your high school class to talk about choosing a STEM major and getting ready
              for college, then answer your students&apos; questions. It&apos;s free.
            </p>
            <p className="mt-4 max-w-xl text-base leading-7 text-fos-ink/70">
              Talks come from our chapters at {chapterNames.slice(0, -1).join(", ")} and {chapterNames.at(-1)}.
            </p>
            <a
              href="#request"
              className="mt-8 inline-flex h-12 items-center justify-center border-2 border-fos-ink bg-fos-ink px-6 font-mono text-[0.75rem] font-bold uppercase tracking-[0.08em] text-white no-underline shadow-[4px_4px_0_#83d7cf] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#83d7cf]"
            >
              Start your request
            </a>
          </div>
          <figure className="m-0">
            <Image
              src="/chapters/fos-presentation.webp"
              alt="The talk's opening slide: What We Wish We Knew, from current STEM students to the next ones walking in"
              width={1280}
              height={720}
              priority
              sizes="(min-width: 1024px) 520px, 100vw"
              className="h-auto w-full rounded-xl border-2 border-fos-ink"
            />
            <figcaption className="mt-3 text-sm text-fos-ink/65">The talk&apos;s opening slide.</figcaption>
          </figure>
        </div>
      </section>

      <section className="border-t-2 border-fos-ink/90 bg-fos-cream px-5 py-12 md:px-8 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h2 className="text-3xl font-extrabold md:text-4xl">The talk</h2>
            <dl className="mt-6 border-t-2 border-fos-ink">
              {facts.map((fact) => (
                <div key={fact.term} className="grid gap-1 border-b border-fos-ink/20 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
                  <dt className="font-heading text-base font-bold">{fact.term}</dt>
                  <dd className="m-0 text-base leading-7 text-fos-ink/80">{fact.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="text-3xl font-extrabold md:text-4xl">What happens next</h2>
            <ol className="mt-6 grid gap-0 border-t-2 border-fos-ink p-0">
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

      <section id="request" tabIndex={-1} aria-labelledby="request-heading" className="scroll-mt-24 px-5 py-12 outline-none md:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <h2 id="request-heading" className="text-3xl font-extrabold md:text-4xl">Your request</h2>
            <p className="mt-3 text-base leading-7 text-fos-ink/70">
              Four questions are required. The rest helps the chapter plan, and you can leave it blank.
            </p>
            <div className="mt-8">
              <PresentationRequestForm initialChapter={initialChapter} />
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
