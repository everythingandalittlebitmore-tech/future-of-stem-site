import { stat } from "node:fs/promises";
import path from "node:path";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { cn } from "@/lib/utils";

type ToolAvailability = "available" | "preview";

type ToolRow = {
  name: string;
  description: string;
  href: string;
  cta: string;
  availability: ToolAvailability;
  screenshot: string;
};

const manualDownloads = [
  { href: "/tools/download/student-semester-toolkit", label: "Manual semester workbook", file: "templates/student-semester-toolkit.xlsx", kind: "Excel workbook" },
  { href: "/tools/download/class-calendar-csv", label: "Blank class calendar CSV", file: "templates/class-calendar-import.csv", kind: "CSV file" },
  { href: "/tools/download/exam-calendar-csv", label: "Blank exam CSV", file: "templates/exam-calendar-import.csv", kind: "CSV file" },
  { href: "/tools/download/study-reminders-csv", label: "Blank reminder CSV", file: "templates/study-reminders-import.csv", kind: "CSV file" },
] as const;

const statusLabel: Record<ToolAvailability, string> = {
  available: "Available now",
  preview: "Work in progress",
};

async function fileSize(file: string) {
  try {
    const { size } = await stat(path.join(process.cwd(), "public", "tools", file));
    return size < 1024 ? "under 1 KB" : `${Math.round(size / 1024)} KB`;
  } catch {
    return null;
  }
}

export async function ToolsLandingPage({ schoolId }: { schoolId?: string }) {
  const semesterHref = schoolId
    ? `/tools/semester-command-center?school=${encodeURIComponent(schoolId)}`
    : "/tools/semester-command-center";

  const tools: ToolRow[] = [
    {
      name: "Semester Setup",
      description: "Create a class calendar, combined syllabus and grade calculator with ChatGPT.",
      href: semesterHref,
      cta: "Open Semester Setup",
      availability: "available",
      screenshot: "/tools/screens/semester.webp",
    },
    {
      name: "Grade Planner",
      description: "Preview target-grade planning for one points-based course.",
      href: "/tools/grade-planner",
      cta: "Preview Grade Planner",
      availability: "preview",
      screenshot: "/tools/screens/grades.webp",
    },
    {
      name: "Registration Planner",
      description: "Preview a workspace for comparing course sections and schedules.",
      href: "/tools/registration",
      cta: "Preview Registration Planner",
      availability: "preview",
      screenshot: "/tools/screens/registration.webp",
    },
  ];

  const downloads = await Promise.all(
    manualDownloads.map(async (download) => ({ ...download, size: await fileSize(download.file) })),
  );

  return (
    <main className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader />

      <section className="flex-1 px-5 pb-16 pt-10 md:px-8 md:pb-20 md:pt-14">
        <div className="mx-auto max-w-6xl">
          <header className="max-w-3xl">
            <h1 className="text-balance text-4xl font-extrabold leading-[1.02] md:text-6xl">Choose a student tool.</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-fos-ink/75">
              Semester Setup is available now. Grade Planner and Registration Planner are early previews that are still
              being built. None of them need an account.
            </p>
          </header>

          <ul data-tool-grid className="m-0 mt-10 grid list-none grid-cols-1 border-t-2 border-fos-ink p-0 md:mt-12">
            {tools.map((tool) => <ToolListRow key={tool.name} tool={tool} />)}
          </ul>

          <details className="group mt-12 max-w-3xl border-t-2 border-fos-ink">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-heading text-xl font-bold marker:content-none">
              <span>Manual planning downloads</span>
              <span className="text-2xl font-light text-fos-ink/60 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">+</span>
            </summary>
            <p className="m-0 pb-2 text-base leading-7 text-fos-ink/75">Blank files you can fill in by hand, without Semester Setup.</p>
            <ul className="m-0 list-none p-0">
              {downloads.map((download) => (
                <li key={download.href} className="border-b border-fos-ink/20">
                  <a href={download.href} download className="flex min-h-14 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3 text-fos-ink no-underline hover:text-fos-primary">
                    <span className="font-semibold underline decoration-fos-ink/25 underline-offset-4">{download.label}</span>
                    <span className="text-sm text-fos-ink/65">{download.kind}{download.size ? `, ${download.size}` : ""}</span>
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

function ToolListRow({ tool }: { tool: ToolRow }) {
  const available = tool.availability === "available";
  return (
    <li className="grid gap-6 border-b border-fos-ink/20 py-8 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] md:items-center md:gap-12 md:py-10">
      <Link href={tool.href} tabIndex={-1} aria-hidden="true" className="block">
        <Image
          src={tool.screenshot}
          alt=""
          width={1280}
          height={800}
          sizes="(min-width: 1152px) 520px, (min-width: 768px) 46vw, 100vw"
          className={cn("h-auto w-full rounded-lg border-2 border-fos-ink/80", !available && "opacity-90")}
        />
      </Link>
      <div>
        <p className={cn("m-0 text-sm font-semibold", available ? "text-fos-primary" : "text-fos-ink/65")}>{statusLabel[tool.availability]}</p>
        <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">{tool.name}</h2>
        <p className="mt-3 max-w-md text-base leading-7 text-fos-ink/80">{tool.description}</p>
        <Link
          data-tool-suite-card
          data-tool-availability={tool.availability}
          href={tool.href}
          aria-label={`${tool.cta}: ${tool.description}`}
          className={cn(
            "mt-6 inline-flex h-12 items-center justify-center border-2 border-fos-ink px-6 font-mono text-[0.75rem] font-bold uppercase tracking-[0.08em] no-underline transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fos-primary",
            available
              ? "bg-fos-ink text-white shadow-[4px_4px_0_#83d7cf] hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#83d7cf] motion-reduce:hover:translate-y-0"
              : "bg-transparent text-fos-ink hover:bg-fos-ink hover:text-white",
          )}
        >
          {tool.cta}
        </Link>
      </div>
    </li>
  );
}
