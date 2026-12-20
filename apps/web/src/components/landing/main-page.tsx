import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import { ArrowRight, FileCheck2, LockKeyhole, MapPinned, Route, ShieldCheck, Users } from "lucide-react";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import { SemesterPlanPreview } from "@/components/landing/semester-plan-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { reviewSummary } from "@/lib/semester/review";
import type { SemesterModel } from "@/lib/semester/types";

const workflow = [
  {
    title: "Add Courses",
    detail: "Paste syllabus text or add courses manually. PDF text can be copied in without uploading files.",
    icon: Route,
  },
  {
    title: "Review Missing Info",
    detail: "Check course details, meetings, exams, grading weights, and deadlines in one guided workspace.",
    icon: FileCheck2,
  },
  {
    title: "Export Packet",
    detail: "Download a mega syllabus, CSV grade tracker, calendar ICS, and print-ready packet.",
    icon: ShieldCheck,
  },
];

function heroDelay(delay: number) {
  return { "--hero-delay": `${delay}ms` } as CSSProperties & Record<"--hero-delay", string>;
}

export function MainPage({ model }: { model: SemesterModel }) {
  const summary = reviewSummary(model);

  return (
    <main className="fos-landing-page min-h-dvh bg-[#f4eee3] font-[Avenir_Next,Inter,Geist,Helvetica_Neue,Arial,sans-serif] text-[#181713]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 md:px-8">
        <Link href="/" className="flex items-center gap-3 no-underline" aria-label="Future of STEM home">
          <Image
            src="/fos-logo-transparent.png"
            alt="Future of STEM"
            width={186}
            height={80}
            priority
            className="h-9 w-auto object-contain md:h-11"
          />
        </Link>
        <nav aria-label="Public navigation" className="hidden items-center gap-8 text-[15px] font-medium md:flex">
          <Link href="/tools/semester-command-center" className="text-foreground no-underline hover:text-fos-primary">
            Tools
          </Link>
          <Link href="/resources/classes" className="text-foreground no-underline hover:text-fos-primary">
            Class Resources
          </Link>
          <Link href="/privacy" className="text-foreground no-underline hover:text-fos-primary">
            Privacy
          </Link>
        </nav>
        <nav aria-label="Mobile public navigation" className="flex items-center gap-4 text-sm font-medium md:hidden">
          <Link href="/tools/semester-command-center" className="text-foreground no-underline">
            Tools
          </Link>
          <Link href="/privacy" className="text-foreground no-underline">
            Privacy
          </Link>
        </nav>
      </header>

      <section className="fos-landing-hero relative overflow-hidden border-y border-[#ded4c3]">
        <div className="fos-landing-color-field absolute inset-0" aria-hidden="true" />
        <div className="fos-landing-ruled absolute inset-0" aria-hidden="true" />
        <div className="fos-landing-color-rail absolute inset-x-0 top-0 h-1" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-12 md:px-8 md:pb-14 md:pt-16">
          <div className="mx-auto max-w-5xl text-center">
            <Badge
              className="fos-hero-reveal mb-5 rounded-full border border-[#006b63]/20 bg-[#006b63] px-4 py-1.5 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(0,107,99,0.14)]"
              style={heroDelay(80)}
            >
              Clemson-first semester planning
            </Badge>
            <h1 className="mx-auto max-w-5xl text-balance text-[3rem] font-semibold leading-[0.96] tracking-normal text-[#171611] sm:text-[3.35rem] md:text-[6.25rem]">
              <span className="fos-hero-reveal block" style={heroDelay(170)}>
                Make every STEM
              </span>
              <span className="fos-hero-reveal block" style={heroDelay(280)}>
                semester easier
              </span>
              <span className="fos-hero-reveal block" style={heroDelay(390)}>
                to understand
              </span>
            </h1>
            <p
              className="fos-hero-reveal mx-auto mt-7 max-w-2xl text-pretty text-lg leading-8 text-[#4e493f] md:text-xl"
              style={heroDelay(520)}
            >
              Future of STEM turns syllabus text into a browser-only mega syllabus, calendar, grade tracker, and
              resource plan for Clemson students.
            </p>
            <div className="fos-hero-reveal mt-8 flex justify-center" style={heroDelay(650)}>
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full bg-[#006b63] px-6 text-base font-semibold text-white shadow-[0_16px_36px_rgba(0,107,99,0.22)] hover:bg-[#005a54]"
              >
                <Link href="/tools/semester-command-center" data-testid="primary-cta">
                  Open student organizer
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <p className="fos-hero-reveal mt-5 text-sm text-[#68675f]" style={heroDelay(760)}>
              No accounts. No database. No stored uploads. Paste, organize, export.
            </p>
          </div>

          <div className="relative mt-10 md:mt-14">
            <ScrollReveal delay={360} offset={36}>
              <div className="fos-preview-drift">
                <SemesterPlanPreview model={model} summary={summary} />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-3 px-4 py-8 md:grid-cols-3 md:px-8">
        {workflow.map((item, index) => {
          const Icon = item.icon;
          return (
            <ScrollReveal key={item.title} delay={index * 120} offset={24}>
              <div className="h-full rounded-md border border-[#ded4c3] bg-[#fffaf1]/80 p-5">
                <Icon className="mb-3 h-5 w-5 text-[#006b63]" aria-hidden="true" />
                <h2 className="text-base font-semibold">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-[#625b50]">{item.detail}</p>
              </div>
            </ScrollReveal>
          );
        })}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10 md:px-8">
        <ScrollReveal offset={24}>
          <div className="grid gap-3 rounded-md border border-[#ded4c3] bg-[#fffaf1]/80 p-4 md:grid-cols-[auto_1fr] md:items-center md:p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[#d9001b]/10 text-[#006b63]">
              <LockKeyhole className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Built around review and privacy</h2>
              <p className="mt-1 text-sm leading-6 text-[#625b50]">
                Public v1 avoids accounts, databases, public file storage, Clemson passwords, Canvas scraping, and
                server-side syllabus uploads.
              </p>
            </div>
          </div>
        </ScrollReveal>
      </section>

      <section id="club" className="mx-auto max-w-7xl px-4 pb-12 md:px-8">
        <ScrollReveal offset={28}>
          <div className="grid gap-8 border-t border-[#ded4c3] pt-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
            <div>
              <Badge className="rounded-full bg-[#006b63] text-white">Built by students</Badge>
              <h2 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">
                A useful tool that also grows Future of STEM.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-[#625b50]">
                The organizer is the reason students share the site. The club is the reason they remember who built it:
                students helping other students get organized, find resources, and start local STEM communities.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {[
                { label: "Founder photo", name: "Your name here", role: "Future of STEM lead" },
                { label: "Club team photo", name: "Leadership team", role: "Clemson student builders" },
              ].map((person) => (
                <div key={person.label} className="rounded-md border border-[#ded4c3] bg-[#fffaf1]/80 p-4">
                  <div className="flex aspect-[4/3] items-center justify-center rounded-md bg-[#006b63]/10 text-[#006b63]">
                    <Users className="h-10 w-10" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-normal text-[#006b63]">{person.label}</p>
                  <h3 className="mt-1 text-lg font-semibold">{person.name}</h3>
                  <p className="text-sm text-[#625b50]">{person.role}</p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      <section className="mx-auto grid max-w-7xl gap-3 px-4 pb-14 md:grid-cols-3 md:px-8">
        {[
          {
            title: "Help students fast",
            detail: "Give students a clean organizer they can use before exams, advising, or a messy first week.",
            icon: FileCheck2,
          },
          {
            title: "Start a chapter",
            detail: "Bring the tool, resource list, and student-led playbook to another school or club.",
            icon: MapPinned,
          },
          {
            title: "Make the builders visible",
            detail: "Add founder photos, leadership credits, and club story without blocking the tool workflow.",
            icon: Users,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <ScrollReveal key={item.title} offset={24}>
              <div className="h-full rounded-md border border-[#ded4c3] bg-[#fffaf1]/80 p-5">
                <Icon className="mb-3 h-5 w-5 text-[#006b63]" aria-hidden="true" />
                <h2 className="text-base font-semibold">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-[#625b50]">{item.detail}</p>
              </div>
            </ScrollReveal>
          );
        })}
      </section>
    </main>
  );
}
