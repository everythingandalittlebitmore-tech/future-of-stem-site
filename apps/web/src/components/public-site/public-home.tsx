import { ChaptersSection } from "./campus-cards";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OrionHeroMark } from "@/components/public-site/orion-hero-mark";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { presentationHref } from "@/components/public-site/presentation-action";
import { chapters } from "@/lib/public-site/chapters";

const teamMembers = [
  {
    name: "Niels Restrepo",
    founderTitle: "Founder",
    role: "President",
    image: "/leadership/niels-restrepo.webp",
    alt: "Niels Restrepo, President and founder of Future of STEM",
    accent: "bg-fos-primary",
  },
  {
    name: "Caleb Milam",
    founderTitle: "Co-founder",
    role: "Vice President",
    image: "/leadership/caleb-milam.webp",
    alt: "Caleb Milam, Vice President and co-founder of Future of STEM",
    accent: "bg-fos-gold",
  },
] as const;

const doors = [
  {
    index: "01",
    title: "Campuses",
    href: "/start",
    copy: "Find your chapter, or start one at your college.",
    tag: "Find your campus",
  },
  {
    index: "02",
    title: "For teachers",
    href: presentationHref(),
    copy: "Free talks for high school classes: about 30 minutes, plus about 15 minutes of questions.",
    tag: "Request a presentation",
  },
  {
    index: "03",
    title: "Ask a question",
    href: "/ask",
    copy: "Ask a Clemson student about a major, a class, or getting ready for college.",
    tag: "Question form",
  },
  {
    index: "04",
    title: "Tools",
    href: "/tools",
    copy: "Plan your semester with Semester Setup, or browse every student tool.",
    tag: "Student tools",
  },
  {
    index: "05",
    title: "Class resources",
    href: "/resources/classes",
    copy: "Browse course guides, practice links, and official support resources.",
    tag: "Class help",
  },
];

const newChapterPresidents = chapters.filter((chapter) => chapter.status === "new");

export function PublicHome() {
  return (
    <main className="min-h-screen overflow-hidden bg-fos-paper text-fos-ink">
      <SiteHeader />

      <section data-surface="dark" className="relative overflow-hidden bg-[#006b63] text-white lg:min-h-[calc(100svh-5rem)]">
        <div className="pointer-events-none absolute inset-0 fos-gwc-color-wash" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 34px), repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 34px)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-2 px-5 pb-4 pt-5 md:gap-6 md:px-8 md:pb-7 md:pt-8 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(320px,470px)] lg:gap-10 lg:py-14">
          <div className="relative">
            <h1 className="fos-gwc-title mt-5" aria-label="Future of STEM">
              <span>Future</span>
              <span>of</span>
              <span>STEM</span>
            </h1>
            <p className="mt-4 max-w-xl text-base font-medium leading-7 text-[#e7f7f4] md:mt-7 md:text-lg md:leading-8">
              Future of STEM helps high school students explore STEM majors and prepare for college. We’re college
              students who give free school presentations and build resources students can use on their own.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-9 md:gap-4">
              <Link
                href="/start"
                className="inline-flex h-12 min-w-[8.5rem] flex-1 items-center justify-center gap-2 border-2 border-white bg-white px-5 font-mono text-[0.75rem] font-bold uppercase tracking-[0.08em] text-[#005b55] no-underline shadow-[5px_5px_0_#d9001b] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#d9001b] sm:flex-none"
              >
                Find your campus
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/tools"
                className="inline-flex h-12 min-w-[8.5rem] flex-1 items-center justify-center border-2 border-white px-5 font-mono text-[0.75rem] font-bold uppercase tracking-[0.08em] text-white no-underline transition hover:bg-white hover:text-[#005b55] sm:flex-none"
              >
                Open tools
              </Link>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[6rem] md:max-w-[22rem] lg:max-w-[460px]">
            <OrionHeroMark />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2 bg-[linear-gradient(90deg,#d9001b,#d7a23a,#83d7cf,#fff9ef,#d9001b)]" aria-hidden="true" />
      </section>

      <ChaptersSection />

      <section id="team" aria-labelledby="founders-heading" className="bg-fos-paper px-5 py-10 md:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="fos-eyebrow text-fos-primary">Student-founded leadership</p>
              <h2 id="founders-heading" className="mt-4 max-w-2xl text-4xl font-extrabold leading-[1.02] md:text-5xl">
                Meet the founders.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-fos-ink/70">
                Niels Restrepo and Caleb Milam started Future of STEM at Clemson. In the chapter&apos;s first semester,
                Clemson members gave 15+ presentations at 10 schools, with 200+ attendees.
              </p>
              <p className="mt-3 max-w-2xl text-base leading-7 text-fos-ink/70">
                Each new chapter has its own president:{" "}
                {newChapterPresidents.map((chapter, index) => (
                  <span key={chapter.id}>
                    {chapter.president} at {chapter.name}
                    {index === newChapterPresidents.length - 1 ? "." : index === newChapterPresidents.length - 2 ? " and " : ", "}
                  </span>
                ))}
              </p>
            </div>
            <Link
              href="/chapters/new"
              className="inline-flex h-11 w-fit shrink-0 items-center justify-center border-2 border-fos-ink bg-fos-ink px-4 font-mono text-[0.72rem] font-bold uppercase tracking-[0.08em] text-white no-underline shadow-[4px_4px_0_#83d7cf] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#83d7cf]"
            >
              Start a chapter
            </Link>
          </div>

          <div data-founder-grid className="mt-9 grid gap-4 lg:grid-cols-6">
            {teamMembers.map((member, memberIndex) => (
              <figure
                key={member.name}
                data-founder-card
                className={`m-0 grid grid-cols-[5.5rem_minmax(0,1fr)] items-stretch gap-3 border-2 border-fos-ink bg-white p-2.5 shadow-[4px_4px_0_rgba(0,107,99,0.12)] sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-4 sm:p-3 lg:col-span-2 lg:grid-cols-[8.25rem_minmax(0,1fr)] ${memberIndex === 0 ? "lg:col-start-2" : ""}`}
              >
                <div
                  data-founder-portrait
                  className="relative self-center overflow-hidden bg-fos-cream ring-1 ring-fos-ink/25"
                >
                  <Image
                    src={member.image}
                    alt={member.alt}
                    width={900}
                    height={1125}
                    sizes="(min-width: 1024px) 132px, (min-width: 450px) 112px, 88px"
                    className="block aspect-[4/5] h-auto w-full object-cover object-center"
                  />
                  <span className={`absolute inset-x-0 bottom-0 h-1 ${member.accent}`} aria-hidden="true" />
                </div>
                <figcaption className="flex min-w-0 flex-col justify-center border-l-2 border-dashed border-fos-ink/20 pl-4">
                  <span className="fos-eyebrow block text-fos-primary">{member.founderTitle}</span>
                  <span className="mt-1.5 block font-heading text-lg font-extrabold leading-tight">{member.name}</span>
                  <span className="mt-1 block text-sm leading-5 text-fos-ink/70">{member.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t-2 border-fos-ink/90 bg-fos-cream px-5 py-12 md:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">
          <p className="fos-eyebrow text-fos-primary">Choose where to start</p>
          <div className="mt-6 border-t-2 border-fos-ink">
            {doors.map((door) => (
              <Link
                key={door.title}
                href={door.href}
                className="group grid grid-cols-[minmax(3rem,auto)_minmax(0,1fr)] items-baseline gap-3 border-b-2 border-fos-ink/20 py-5 no-underline transition hover:bg-white md:grid-cols-[minmax(4rem,auto)_minmax(0,0.9fr)_minmax(0,1.1fr)_auto] md:items-center md:gap-8 md:py-6"
              >
                <span className="font-mono text-sm font-bold text-fos-ink/70">{door.index}</span>
                <span className="font-heading text-2xl font-extrabold text-fos-ink transition group-hover:text-fos-primary md:text-3xl">
                  {door.title}
                </span>
                <span className="col-start-2 text-sm leading-6 text-fos-ink/70 md:col-start-3">{door.copy}</span>
                <span className="col-start-2 mt-1 inline-flex items-center gap-1.5 font-mono text-[0.66rem] font-bold uppercase tracking-[0.12em] text-fos-primary md:col-start-4 md:mt-0">
                  {door.tag}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
