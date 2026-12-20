import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, CalendarDays, ChartNoAxesCombined, FileArchive, GraduationCap } from "lucide-react";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { cn } from "@/lib/utils";

type ToolAvailability = "available" | "preview";

type ToolSuiteCardModel = {
  name: string;
  description: string;
  href: string;
  cta: string;
  availability: ToolAvailability;
  icon: LucideIcon;
  iconClassName: string;
};

const manualDownloads = [
  { href: "/tools/download/student-semester-toolkit", label: "Manual semester workbook" },
  { href: "/tools/download/class-calendar-csv", label: "Blank class calendar CSV" },
  { href: "/tools/download/exam-calendar-csv", label: "Blank exam CSV" },
  { href: "/tools/download/study-reminders-csv", label: "Blank reminder CSV" },
] as const;

export function ToolsLandingPage({ schoolId }: { schoolId?: string }) {
  const semesterHref = schoolId
    ? `/tools/semester-command-center?school=${encodeURIComponent(schoolId)}`
    : "/tools/semester-command-center";

  const tools: ToolSuiteCardModel[] = [
    {
      name: "Semester Setup",
      description: "Create a class calendar, combined syllabus and grade calculator with ChatGPT.",
      href: semesterHref,
      cta: "Open Semester Setup",
      availability: "available",
      icon: CalendarDays,
      iconClassName: "bg-[linear-gradient(145deg,#ffb52e_0%,#ff8a16_100%)]",
    },
    {
      name: "Grade Planner",
      description: "Preview target-grade planning for one points-based course.",
      href: "/tools/grade-planner",
      cta: "Preview Grade Planner",
      availability: "preview",
      icon: ChartNoAxesCombined,
      iconClassName: "bg-[#a7a7ab]",
    },
    {
      name: "Registration Planner",
      description: "Preview a workspace for comparing course sections and schedules.",
      href: "/tools/registration",
      cta: "Preview Registration Planner",
      availability: "preview",
      icon: GraduationCap,
      iconClassName: "bg-[#8f8f94]",
    },
  ];

  return (
    <main className="flex min-h-screen flex-col bg-white text-[#1d1d1f]">
      <SiteHeader cta={{ label: "Ask Future of STEM", href: "/ask" }} />

      <div className="flex-1 bg-white" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
        <section className="px-5 pb-10 pt-10 sm:px-8 sm:pb-16 sm:pt-16 lg:pb-20 lg:pt-20">
          <header className="mx-auto max-w-4xl text-center">
            <p className="text-lg font-semibold tracking-[-0.01em] text-[#1d1d1f]">Future of STEM Tools</p>
            <h1 className="mx-auto mt-3 max-w-[920px] text-balance text-[clamp(2.2rem,5.2vw,4.75rem)] font-semibold leading-[1.04] tracking-[-0.045em] sm:mt-4">
              Choose a student tool.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-pretty text-base leading-7 text-[#6e6e73] sm:mt-6 sm:text-xl sm:leading-8">
              Semester Setup is available now; the other tools are open as work-in-progress previews.
            </p>
          </header>

          <div data-tool-grid className="mx-auto mt-8 grid w-full max-w-[1355px] grid-cols-1 gap-4 sm:mt-14 sm:gap-[25px] lg:mt-16 lg:grid-cols-3">
            {tools.map((tool) => <ToolSuiteCard key={tool.name} tool={tool} />)}
          </div>

          <details className="group mx-auto mt-12 w-full max-w-[1355px] border-t border-[#d2d2d7] text-[#1d1d1f]">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-semibold marker:content-none">
              <span>Manual planning downloads</span>
              <span className="text-2xl font-light text-[#6e6e73] transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">+</span>
            </summary>
            <div className="grid gap-3 border-t border-[#e5e5e7] py-5 sm:grid-cols-2 lg:grid-cols-4">
              {manualDownloads.map((download) => <ManualLink key={download.href} {...download} />)}
            </div>
          </details>
        </section>
      </div>

      <SiteFooter />
    </main>
  );
}

function ToolSuiteCard({ tool }: { tool: ToolSuiteCardModel }) {
  const Icon = tool.icon;
  const available = tool.availability === "available";

  return (
    <Link
      data-tool-suite-card
      data-tool-availability={tool.availability}
      href={tool.href}
      aria-label={`${tool.cta}: ${tool.description}`}
      className={cn(
        "fos-tool-suite-card group flex min-h-[280px] flex-col rounded-[16px] p-5 text-[#1d1d1f] no-underline transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066cc] focus-visible:ring-4 focus-visible:ring-[#0066cc]/25 focus-visible:ring-offset-4 sm:min-h-[390px] sm:rounded-[20px] sm:p-9 lg:min-h-[470px] lg:p-8 xl:p-10",
        available
          ? "bg-[linear-gradient(145deg,#dff7f2_0%,#fff4d9_100%)] shadow-[0_20px_55px_-34px_rgba(0,107,99,0.65)] ring-1 ring-[#006b63]/20"
          : "bg-[#f1f1f3] text-[#4b4b4f] shadow-none ring-1 ring-[#d2d2d7] hover:bg-[#e8e8eb]",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div data-tool-icon className={`fos-tool-suite-icon flex size-16 items-center justify-center rounded-[16px] shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_4px_12px_rgba(0,0,0,0.12)] sm:size-[88px] sm:rounded-[19px] ${tool.iconClassName}`}>
          <Icon className="size-12 text-white" strokeWidth={2.25} aria-hidden="true" />
        </div>
        <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", available ? "bg-[#006b63] text-white" : "border border-[#b5b5ba] bg-white/70 text-[#4b4b4f]")}>
          {available ? "Available now" : "Work in progress"}
        </span>
      </div>

      <h2 className="mt-7 text-[clamp(1.65rem,2.4vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.035em] sm:mt-10">{tool.name}</h2>
      <p className={cn("mt-4 text-base leading-7 sm:text-[1.05rem]", available ? "text-[#1d1d1f]" : "text-[#5f5f63]")}>{tool.description}</p>

      <span className={cn("mt-auto inline-flex min-h-11 items-end gap-1 pt-5 text-base font-medium sm:pt-8 sm:text-[1.05rem]", available ? "text-[#0066cc]" : "text-[#4b4b4f]")}>
        {tool.cta}
        <ArrowRight data-tool-arrow className="fos-tool-suite-arrow mb-0.5 size-[1.05rem]" aria-hidden="true" />
      </span>
    </Link>
  );
}

function ManualLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} download className="flex min-h-14 items-center justify-between gap-3 rounded-xl bg-[#f5f5f7] px-4 text-sm font-semibold text-[#1d1d1f] no-underline transition-colors hover:bg-[#e8e8ed] motion-reduce:transition-none">
      {label}<FileArchive className="size-4 shrink-0 text-[#0066cc]" aria-hidden="true" />
    </a>
  );
}
