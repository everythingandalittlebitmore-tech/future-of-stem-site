"use client";

import Link from "next/link";
import styles from "@/components/major-discovery/multi-school-major-guide.module.css";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpenText,
  Calculator,
  CheckCircle2,
  CircleDollarSign,
  Cpu,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  Leaf,
  Lightbulb,
  MessageCircleQuestion,
  Microscope,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { ProgramFact } from "@/components/major-discovery/major-discovery-evidence";
import { MultiSchoolEvidenceSheet } from "@/components/major-discovery/multi-school-evidence-sheet";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import {
  buildMajorDiscoveryPresentation,
  canRenderEvidenceValue,
  type MajorDiscoveryPresentation,
} from "@/content/multi-school-major-presentation";
import {
  getMajorDirectoryHref,
  getSchoolDirectoryHref,
  getSchoolMajorRecord,
  majorDirectoryCategories,
  schoolDirectoryDefinitions,
  schoolMajorDirectoryBySchool,
  type MajorDirectoryItem,
} from "@/content/school-major-directory";
import type {
  MajorDirectoryCategory,
  SchoolId,
} from "@/content/school-major-directory-types";
import { majorGuideParentHierarchy, schoolParentHierarchy } from "@/lib/site-hierarchy";
import { cn } from "@/lib/utils";

const categoryConfig: Record<MajorDirectoryCategory, {
  line: string;
  icon: LucideIcon;
  accent: string;
  text: string;
  gradient: string;
}> = {
  Science: {
    line: "Living systems, matter, Earth, and physical discovery.",
    icon: Microscope,
    accent: "#2c8b6f",
    text: "#1f5f4c",
    gradient: "linear-gradient(135deg,#2c8b6f 0%,#8fcf9f 52%,#f6d36d 100%)",
  },
  Technology: {
    line: "Software, information, security, systems, and AI.",
    icon: Cpu,
    accent: "#522d80",
    text: "#432568",
    gradient: "linear-gradient(135deg,#0f766e 0%,#244c72 58%,#522d80 100%)",
  },
  Engineering: {
    line: "Design, build, test, and improve physical systems.",
    icon: Wrench,
    accent: "#f56600",
    text: "#964200",
    gradient: "linear-gradient(135deg,#f56600 0%,#d9372f 45%,#263f3a 100%)",
  },
  "Math & Data": {
    line: "Proof, models, statistics, risk, and quantitative decisions.",
    icon: Calculator,
    accent: "#2f7fa1",
    text: "#255f78",
    gradient: "linear-gradient(135deg,#255f78 0%,#2f7fa1 48%,#77c8b6 100%)",
  },
  Health: {
    line: "Human health, clinical preparation, prevention, and care systems.",
    icon: HeartPulse,
    accent: "#c83850",
    text: "#8f2638",
    gradient: "linear-gradient(135deg,#b62f48 0%,#e66b74 50%,#f5c66d 100%)",
  },
  Environment: {
    line: "Climate, food, agriculture, ecosystems, and natural resources.",
    icon: Leaf,
    accent: "#4d7f3b",
    text: "#365d29",
    gradient: "linear-gradient(135deg,#356b49 0%,#75a85a 52%,#d5b64c 100%)",
  },
};

export function MultiSchoolMajorDiscoveryApp({
  schoolId,
  majorId,
}: {
  schoolId: SchoolId;
  majorId?: string | null;
}) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [selectedCategory, setSelectedCategory] = useState<MajorDirectoryCategory | "All">("All");
  const [visibleCount, setVisibleCount] = useState(12);
  const mobileFiltersRef = useRef<HTMLDetailsElement>(null);
  const mobileFiltersSummaryRef = useRef<HTMLElement>(null);
  const selectedMajor = getSchoolMajorRecord(schoolId, majorId);
  const school = schoolDirectoryDefinitions[schoolId];
  const majors = schoolMajorDirectoryBySchool[schoolId];

  const counts = useMemo(() => Object.fromEntries(majorDirectoryCategories.map((category) => [
    category,
    majors.filter((major) => major.category === category).length,
  ])) as Record<MajorDirectoryCategory, number>, [majors]);

  const filteredMajors = useMemo(() => {
    const normalized = deferredQuery.trim().toLowerCase();
    return majors.filter((major) => {
      if (selectedCategory !== "All" && major.category !== selectedCategory) return false;
      if (!normalized) return true;
      return [
        major.officialName,
        ...major.aliases,
        major.area,
        major.category,
        major.description,
        major.college,
        major.academicUnit,
        ...major.evidenceProfile.positions.flatMap((position) => [position.title, position.taskSummary]),
      ].join(" ").toLowerCase().includes(normalized);
    }).sort((first, second) => first.officialName.localeCompare(second.officialName));
  }, [deferredQuery, majors, selectedCategory]);
  const visibleMajors = filteredMajors.slice(0, visibleCount);


  function selectCategory(category: MajorDirectoryCategory, closeMobile = false) {
    setSelectedCategory((current) => current === category ? "All" : category);
    setVisibleCount(12);
    if (closeMobile && mobileFiltersRef.current) {
      mobileFiltersRef.current.open = false;
      mobileFiltersSummaryRef.current?.focus();
    }
  }

  if (selectedMajor) return <MajorGuide major={selectedMajor} />;

  return (
    <main className="flex min-h-screen flex-col overflow-x-hidden bg-fos-paper text-fos-ink">
      <SiteHeader
        breadcrumbs={schoolParentHierarchy(schoolId, school.shortName)}
        majorsHref={getSchoolDirectoryHref(schoolId)}
      />
      <section className="relative flex-1">
        <div className="pointer-events-none absolute inset-0 h-[430px] fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1248px] px-5 pb-16 pt-9 md:px-8 md:pt-12">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-[clamp(2.35rem,6vw,3.9rem)] font-extrabold leading-[0.95] tracking-tight">Major Discovery</h1>
              <p className="mt-3 max-w-2xl border-l-4 border-fos-gold pl-4 text-base font-medium leading-7 text-fos-ink/70">
                Compare verified undergraduate STEM, health, and environmental programs at {school.shortName}.
              </p>
            </div>
            <p className="font-mono text-sm font-bold text-fos-ink/65"><span className="text-fos-ink">{filteredMajors.length}</span> of {majors.length} majors</p>
          </div>

          <details ref={mobileFiltersRef} className="group mt-5 border-2 border-fos-ink bg-white sm:hidden">
            <summary ref={mobileFiltersSummaryRef} className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 font-mono text-xs font-bold uppercase tracking-[0.08em] marker:content-none">
              Filters
              <span aria-hidden="true">{selectedCategory === "All" ? "All categories" : selectedCategory} <span className="inline-block transition-transform group-open:rotate-45">+</span></span>
            </summary>
            <div className="grid grid-cols-1 gap-2 border-t-2 border-fos-ink/15 p-3" role="group" aria-label="Filter by major category">
              {majorDirectoryCategories.map((category) => (
                <CategoryButton
                  key={category}
                  category={category}
                  count={counts[category]}
                  active={selectedCategory === category}
                  onClick={() => selectCategory(category, true)}
                />
              ))}
            </div>
          </details>

          <div className="mt-7 hidden grid-cols-2 gap-3 sm:grid sm:grid-cols-3 xl:grid-cols-6" role="group" aria-label="Filter by major category">
            {majorDirectoryCategories.map((category) => (
              <CategoryButton
                key={category}
                category={category}
                count={counts[category]}
                active={selectedCategory === category}
                onClick={() => selectCategory(category)}
              />
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative block w-full sm:max-w-md">
              <span className="sr-only">Search {school.shortName} majors and positions</span>
              <input
                value={query}
                name="major-search"
                autoComplete="off"
                onChange={(event) => { setQuery(event.target.value); setVisibleCount(12); }}
                placeholder="Search majors or related positions…"
                className="h-12 w-full border-2 border-fos-ink/70 bg-white px-4 pr-11 text-base font-medium outline-none placeholder:text-fos-ink/60 focus:border-fos-primary focus:ring-3 focus:ring-fos-primary/15"
              />
              <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fos-ink/65" aria-hidden="true" />
            </label>
            {selectedCategory !== "All" || query ? (
              <button
                type="button"
                onClick={() => { setSelectedCategory("All"); setQuery(""); setVisibleCount(12); }}
                className="min-h-11 border-2 border-fos-ink bg-white px-4 font-mono text-xs font-bold uppercase tracking-[0.06em] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25"
              >Clear filters</button>
            ) : null}
          </div>

          <div className="mt-7 grid gap-6 lg:grid-cols-2">
            {visibleMajors.map((major) => <MajorCard key={major.key} major={major} />)}
          </div>
          {visibleCount < filteredMajors.length ? (
            <div className="mt-7 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + 12)}
                className="min-h-12 border-2 border-fos-ink bg-white px-5 font-mono text-xs font-bold uppercase tracking-[0.06em] shadow-[3px_3px_0_rgba(22,33,31,0.22)] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[5px_5px_0_rgba(22,33,31,0.25)]"
              >
                Show {Math.min(12, filteredMajors.length - visibleCount)} more majors
              </button>
              <p className="mt-3 text-sm text-fos-ink/65" aria-live="polite">Showing {visibleMajors.length} of {filteredMajors.length} matching majors.</p>
            </div>
          ) : null}
          {filteredMajors.length === 0 ? (
            <div className="mt-7 border-2 border-dashed border-fos-ink/25 bg-white p-8 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-fos-red" aria-hidden="true" />
              <h2 className="mt-4 text-2xl font-bold">No majors match that search.</h2>
            </div>
          ) : null}
        </div>
      </section>
      <SiteFooter majorsHref={getSchoolDirectoryHref(schoolId)} />
    </main>
  );
}

function CategoryButton({ category, count, active, onClick }: { category: MajorDirectoryCategory; count: number; active: boolean; onClick: () => void }) {
  const config = categoryConfig[category];
  const Icon = config.icon;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex min-h-14 min-w-0 items-center justify-between gap-2 border-2 px-3 text-left text-sm font-bold transition focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25",
        active ? "border-fos-ink bg-fos-ink text-white shadow-[4px_4px_0_rgba(22,33,31,0.24)]" : "border-fos-ink/25 bg-white hover:border-fos-ink",
      )}
    >
      <span className="flex min-w-0 items-center gap-2"><Icon className="h-4 w-4 shrink-0" style={{ color: active ? "white" : config.accent }} aria-hidden="true" /><span>{category}</span></span>
      <span className="font-mono text-[0.68rem]">{count}</span>
    </button>
  );
}

function MajorCard({ major }: { major: MajorDirectoryItem }) {
  const config = categoryConfig[major.category];
  const Icon = config.icon;
  return (
    <article className="min-w-0" style={{ contentVisibility: "auto", containIntrinsicSize: "270px" }}>
      <Link
        href={getMajorDirectoryHref(major)}
        className="group flex min-h-[220px] w-full flex-col overflow-hidden border-2 border-fos-ink/15 bg-white p-4 text-left shadow-[4px_4px_0_rgba(22,33,31,0.08)] transition-[transform,box-shadow,border-color] hover:-translate-y-1 hover:border-fos-ink hover:shadow-[7px_7px_0_rgba(22,33,31,0.18)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25 motion-reduce:transform-none md:min-h-[270px] md:p-7"
      >
        <div className="flex min-w-0 items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-fos-ink/80 shadow-[2px_2px_0_rgba(22,33,31,0.3)]" style={{ background: config.gradient }}><Icon className="h-6 w-6 text-white" aria-hidden="true" /></span>
            <div className="min-w-0">
              <h2 className="text-[1.22rem] font-extrabold leading-tight tracking-tight">{major.officialName}</h2>
              <p className="mt-1 font-mono text-[0.68rem] font-bold uppercase tracking-[0.08em]" style={{ color: config.text }}>{major.college}</p>
            </div>
          </div>
          <ArrowRight className="mt-2 h-5 w-5 shrink-0 text-fos-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </div>
        <p className="mt-3 line-clamp-3 text-sm font-medium leading-6 text-fos-ink/70 md:mt-5">{major.description}</p>
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-3 font-mono text-[0.68rem] font-bold uppercase tracking-[0.04em] text-fos-ink/65 md:pt-5">
          <span>{major.credential}</span><span>{major.variants.length} {major.variants.length === 1 ? "path" : "paths"}</span><span>{major.locations.length} {major.locations.length === 1 ? "location" : "locations"}</span>
        </div>
      </Link>
    </article>
  );
}

function MajorGuide({ major }: { major: MajorDirectoryItem }) {
  const presentation = buildMajorDiscoveryPresentation(major);
  const config = categoryConfig[presentation.category];
  const Icon = config.icon;
  const isCompactClemsonGuide = presentation.schoolId === "clemson";
  return (
    <main className={cn("flex min-h-screen flex-col overflow-x-hidden bg-fos-paper text-fos-ink", isCompactClemsonGuide && styles.clemsonGuide)}>
      <SiteHeader
        breadcrumbs={majorGuideParentHierarchy(major.schoolId, major.school.shortName, getSchoolDirectoryHref(major.schoolId))}
        majorsHref={getSchoolDirectoryHref(major.schoolId)}
      />
      <section className="relative flex-1">
        <div className="pointer-events-none absolute inset-0 h-[360px] fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div data-testid={isCompactClemsonGuide ? "major-guide-frame" : undefined} className={cn("relative mx-auto max-w-[1248px] px-5 pb-16 pt-4 md:px-8 md:pt-5", isCompactClemsonGuide && "lg:pt-2", isCompactClemsonGuide && styles.guideFrame)}>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <nav aria-label="On this page" className="text-sm">
              <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
                {guideContents(isCompactClemsonGuide).map((item) => (
                  <li key={item.href}><a href={item.href} className="inline-flex min-h-8 items-center font-semibold text-fos-primary underline decoration-fos-primary/40 underline-offset-4 hover:text-fos-ink hover:decoration-current">{item.label}</a></li>
                ))}
              </ul>
            </nav>
            <span className="border-2 border-fos-primary bg-white px-2.5 py-1 font-mono text-[0.68rem] font-bold uppercase tracking-[0.08em] text-fos-primary">Reviewed {major.checkedAt}</span>
          </div>
          <header className={cn("mt-3 max-w-5xl", isCompactClemsonGuide && "mt-2 lg:mt-2", isCompactClemsonGuide && styles.guideIntro)}>
            {!isCompactClemsonGuide ? <p className="fos-eyebrow text-fos-primary">Future of STEM decision snapshot</p> : null}
            <h1 className={cn("mt-2 text-pretty text-[clamp(2.05rem,5vw,4rem)] font-extrabold leading-[0.96] tracking-tight", isCompactClemsonGuide && "mt-0 lg:text-[clamp(2.05rem,4vw,3.5rem)]", isCompactClemsonGuide && styles.guideTitle)}>{presentation.program.officialName} at {presentation.program.schoolShortName}</h1>
            {!isCompactClemsonGuide ? <p className="mt-3 font-mono text-xs font-bold uppercase tracking-[0.06em] text-fos-ink/70">{presentation.category} / {presentation.area} / {presentation.program.degreeVariant}</p> : null}
          </header>

          <div data-testid={isCompactClemsonGuide ? "major-opening-snapshot" : undefined} className={cn("mt-5 grid min-w-0 items-start gap-5 lg:grid-cols-2", isCompactClemsonGuide && "mt-3", isCompactClemsonGuide && styles.openingSnapshot)}>
            <section className={cn("min-w-0 overflow-hidden border-2 border-fos-ink bg-white p-4 shadow-[6px_6px_0_rgba(22,33,31,0.16)] md:p-5", isCompactClemsonGuide && "lg:p-4")} aria-labelledby="major-summary-title">
              <div className={cn("relative min-h-[175px] overflow-hidden border-2 border-fos-ink/80", isCompactClemsonGuide && styles.majorBanner)} style={{ background: config.gradient }}>
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/40 to-transparent" aria-hidden="true" />
                <div className="absolute left-4 top-2 inline-flex items-center gap-2 whitespace-nowrap border-2 border-fos-ink bg-white px-2 py-2 font-mono text-[0.65rem] font-bold uppercase tracking-[0.04em] shadow-[3px_3px_0_rgba(22,33,31,0.18)] sm:top-4 sm:px-3 sm:text-xs sm:tracking-[0.06em]"><Icon className="h-4 w-4" style={{ color: config.accent }} aria-hidden="true" />{presentation.area}</div>
                <div className="absolute inset-x-4 bottom-4 text-white"><p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-white/85">{presentation.program.schoolShortName} · {presentation.program.degreeVariant}</p><p id="major-summary-title" className="mt-1 text-2xl font-extrabold">{presentation.program.officialName}</p></div>
              </div>
              <dl className="mt-3 grid border-2 border-fos-ink/15 bg-fos-cream sm:grid-cols-2">
                <ProgramFact label="Degree" value={presentation.program.degreeVariant} />
                <ProgramFact label="College / unit" value={presentation.program.college} />
                <ProgramFact label="Locations" value={formatLocations(presentation.program.locations)} />
                <ProgramFact label="Requirements updated" value={presentation.program.requirementsLabel} />
              </dl>
              <Link href={presentation.askHref} className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 border-2 border-fos-ink bg-fos-primary px-4 text-center font-mono text-xs font-bold uppercase tracking-[0.05em] text-white shadow-[3px_3px_0_#d9001b] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25 motion-reduce:transform-none">Ask about {presentation.program.officialName}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              <section className="mt-4 border-t-2 border-fos-ink/15 pt-3" aria-labelledby="about-this-major-title">
                <h2 id="about-this-major-title" className="text-lg font-extrabold">About this major</h2>
                <p className="mt-1.5 text-sm font-medium leading-5 text-fos-ink/75">{presentation.description.displayValue}</p>
                <a href={presentation.program.programPageUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-1.5 py-2 text-xs font-bold text-fos-primary underline decoration-2 underline-offset-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25">{presentation.program.schoolShortName} program overview<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
              </section>
            </section>

            <div className={cn("min-w-0 border-2 border-fos-ink/15 bg-white p-4 shadow-[4px_4px_0_rgba(22,33,31,0.08)] md:p-5", isCompactClemsonGuide && "lg:p-3", isCompactClemsonGuide && styles.evidenceCard)}>
              <MultiSchoolEvidenceSheet presentation={presentation} afterHeader={<RequirementsAction presentation={presentation} compact={isCompactClemsonGuide} />} />
            </div>
          </div>

          {presentation.studentLens ? <>
            <ClemsonDecisionGuide presentation={presentation} />
            <ClemsonSourcesDisclosure presentation={presentation} />
          </> : <>
            <div className="mt-7 grid gap-5 md:grid-cols-2">
              <DecisionCard title="What May Appeal" claims={presentation.appealClaims} presentation={presentation} icon={CheckCircle2} tone="positive" />
              <DecisionCard title="What to Verify" claims={presentation.verificationPrompts} presentation={presentation} icon={ShieldCheck} tone="caution" />
            </div>
            <EvidenceBand presentation={presentation} />
          </>}
        </div>
      </section>
      <SiteFooter majorsHref={getSchoolDirectoryHref(major.schoolId)} />
    </main>
  );
}

function RequirementsAction({ presentation, compact = false }: { presentation: MajorDiscoveryPresentation; compact?: boolean }) {
  const variants = presentation.program.variants;
  if (variants.length === 1) return <ExternalAction href={variants[0].requirementsUrl} compact={compact}>View degree requirements</ExternalAction>;
  return (
    <details className={cn("mt-3 border-2 border-fos-ink bg-white shadow-[3px_3px_0_rgba(22,33,31,0.14)]", compact && "lg:mt-2", compact && styles.requirementsAction)}>
      <summary className={cn("flex min-h-12 cursor-pointer items-center justify-center px-4 text-center font-mono text-xs font-bold uppercase tracking-[0.05em] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25", compact && "lg:min-h-10", compact && styles.requirementsTrigger)}>View degree options</summary>
      <ul className="border-t-2 border-fos-ink/15 px-3 pb-2">
        {variants.map((variant) => <li key={variant.id}><a href={variant.requirementsUrl} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-between gap-3 border-b border-fos-ink/10 py-2 text-xs font-bold text-fos-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25"><span>{variant.label}<span className="mt-0.5 block font-normal text-fos-ink/65">{variant.campuses.join(", ")}</span></span><ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a></li>)}
      </ul>
    </details>
  );
}

function ExternalAction({ href, children, compact = false }: { href: string; children: React.ReactNode; compact?: boolean }) {
  return <a href={href} target="_blank" rel="noreferrer" className={cn("mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 border-2 border-fos-ink bg-white px-4 text-center font-mono text-xs font-bold uppercase tracking-[0.05em] shadow-[3px_3px_0_rgba(22,33,31,0.14)] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25 motion-reduce:transform-none", compact && "lg:mt-2 lg:min-h-11", compact && styles.requirementsAction, compact && styles.requirementsTrigger)}>{children}<ExternalLink className="h-4 w-4" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>;
}

function ClemsonDecisionGuide({ presentation }: { presentation: MajorDiscoveryPresentation }) {
  const lens = presentation.studentLens;
  if (!lens) return null;
  const paySource = presentation.sources.find((source) => presentation.midCareerPay.sourceIds.includes(source.id));
  const cells = [
    { title: "What studying it feels like", icon: BookOpenText, body: <p>{lens.studyExperience}</p>, className: "bg-fos-cream" },
    { title: "One thing to know", icon: Lightbulb, body: <p>{lens.oneThingToKnow}</p>, className: "bg-white" },
    { title: "Ask yourself", icon: MessageCircleQuestion, body: <ol className="grid gap-2">{lens.questions.map((question, index) => <li key={question} className="grid grid-cols-[1.35rem_minmax(0,1fr)] gap-2"><span className="font-mono text-xs font-extrabold text-fos-primary">{index + 1}</span><span>{question}</span></li>)}</ol>, className: "bg-white" },
  ] as const;
  return (
    <section className="mt-7 overflow-hidden border-2 border-fos-ink bg-white shadow-[5px_5px_0_rgba(22,33,31,0.12)]" aria-labelledby="before-you-choose-title">
      <header className="border-b-2 border-fos-ink/15 px-5 py-4 md:px-6">
        <p className="fos-eyebrow text-fos-primary">Clemson decision guide</p>
        <h2 id="before-you-choose-title" className="mt-1 text-2xl font-extrabold">Before You Choose</h2>
      </header>
      <div className="grid min-w-0 gap-px bg-fos-ink/15 md:grid-cols-2 xl:grid-cols-4">
        {cells.map(({ title, icon: Icon, body, className }) => <section key={title} className={cn("min-w-0 p-5", className)}><div className="flex items-center gap-2"><Icon className="h-4 w-4 shrink-0 text-fos-primary" aria-hidden="true" /><h3 className="text-sm font-extrabold">{title}</h3></div><div className="mt-3 text-sm font-medium leading-6 text-fos-ink/75">{body}</div></section>)}
        <section className="min-w-0 bg-fos-cream p-5">
          <div className="flex items-center gap-2"><CircleDollarSign className="h-4 w-4 shrink-0 text-fos-primary" aria-hidden="true" /><h3 className="text-sm font-extrabold">Longer-term context</h3></div>
          <p className="mt-3 font-mono text-2xl font-extrabold tabular-nums">{canRenderEvidenceValue(presentation.midCareerPay) ? presentation.midCareerPay.value : "Not available"}</p>
          <p className="mt-1 text-[0.7rem] font-semibold leading-4 text-fos-ink/70">National median for U.S. graduates ages 35–45 · 2024</p>
          <p className="mt-2 text-[0.7rem] font-medium leading-4 text-fos-ink/65">{presentation.midCareerPay.sourceCategory}. Group evidence, not a prediction for one student.</p>
          {paySource ? <a href={paySource.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-1.5 py-2 text-[0.7rem] font-bold text-fos-primary underline decoration-2 underline-offset-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25">Pay source<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a> : null}
        </section>
      </div>
      {presentation.careerPreparation.summary ? (
        <section className="grid gap-2 border-t-2 border-fos-ink/15 bg-white px-5 py-3 md:grid-cols-[auto_minmax(0,1fr)] md:items-start md:gap-4 md:px-6" aria-labelledby="career-preparation-title">
          <div className="flex items-center gap-2"><GraduationCap className="h-4 w-4 shrink-0 text-fos-primary" aria-hidden="true" /><h3 id="career-preparation-title" className="text-sm font-extrabold">Career preparation</h3></div>
          <p className="text-sm font-medium leading-6 text-fos-ink/75">{presentation.careerPreparation.summary}</p>
        </section>
      ) : null}
    </section>
  );
}

function ClemsonSourcesDisclosure({ presentation }: { presentation: MajorDiscoveryPresentation }) {
  const careerSource = presentation.careerSource;
  const fieldMatchLabel = careerSource?.fieldMatch === "direct-field" ? "direct field match" : careerSource?.fieldMatch === "blended-field" ? "blended field proxy" : "closest-field proxy";

  return (
    <section className="mt-4" aria-labelledby="clemson-guide-sources">
      <h2 id="clemson-guide-sources" className="sr-only">Clemson guide sources</h2>
      <details className="border-2 border-fos-ink/20 bg-white shadow-[3px_3px_0_rgba(22,33,31,0.08)]">
        <summary className="flex min-h-12 cursor-pointer items-center px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.05em] text-fos-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25">Sources &amp; How to Read This Guide</summary>
        <div className="border-t-2 border-fos-ink/15 p-4 md:p-5">
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">{presentation.sources.slice(0, 4).map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 text-sm font-bold text-fos-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25">{source.title}<ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span className="sr-only"> Opens in a new tab.</span></a></li>)}</ul>
          <div className="mt-4 grid gap-3 border-t border-fos-ink/15 pt-4 text-sm font-medium leading-6 text-fos-ink/70 md:grid-cols-2"><p>{careerSource ? <>Most common positions use Census weights in pooled 2018–2024 ACS PUMS data, excluding 2020. The sample covers employed degree holders ages 22–35 who weren’t enrolled. This guide uses {careerSource.censusFieldLabel} (FOD {careerSource.censusFieldCodes.join(" + ")}; unweighted n={careerSource.unweightedSample.toLocaleString()}; {fieldMatchLabel}). These are national patterns, not Clemson outcomes.</> : null}</p><p>{presentation.program.cipTitle} (CIP {presentation.program.cip6}) is compared with the New York Fed category {presentation.pay.sourceCategory}. National evidence describes groups and is not a prediction for one student. Future of STEM is independent and is not endorsed by {presentation.program.schoolName}.</p></div>
        </div>
      </details>
    </section>
  );
}

function DecisionCard({ title, claims, presentation, icon: Icon, tone }: { title: string; claims: MajorDiscoveryPresentation["appealClaims"]; presentation: MajorDiscoveryPresentation; icon: LucideIcon; tone: "positive" | "caution" }) {
  const style = tone === "positive" ? "border-[#2c8b6f]/35 bg-[#f3fbf7] text-[#1f5f4c]" : "border-fos-red/30 bg-[#fff7ef] text-fos-red";
  return (
    <section className={cn("border-2 p-5 md:p-6", style)} aria-labelledby={`decision-${tone}-title`}>
      <div className="flex items-center gap-3"><Icon className="h-5 w-5" aria-hidden="true" /><h2 id={`decision-${tone}-title`} className="text-xl font-extrabold text-fos-ink">{title}</h2></div>
      <ul className="mt-4 grid gap-3">{claims.slice(0, 3).map((claim) => {
        const source = presentation.sources.find((item) => claim.sourceIds.includes(item.id));
        return <li key={claim.id} className="grid min-w-0 grid-cols-[12px_minmax(0,1fr)] gap-3 text-sm font-semibold leading-6 text-fos-ink/75"><span className="mt-2 h-2 w-2 border border-current bg-current" aria-hidden="true" /><span>{claim.displayValue}{source ? <a href={source.url} target="_blank" rel="noreferrer" className="ml-2 inline-flex min-h-11 items-center align-middle font-mono text-[0.65rem] font-bold uppercase text-fos-primary underline underline-offset-4">Source<span className="sr-only">: {source.publisher}, opens in a new tab</span></a> : null}</span></li>;
      })}</ul>
    </section>
  );
}

function EvidenceBand({ presentation }: { presentation: MajorDiscoveryPresentation }) {
  return (
    <section className="mt-7 border-2 border-fos-ink/15 bg-white p-5 shadow-[4px_4px_0_rgba(22,33,31,0.08)] md:p-7" aria-labelledby="guide-sources">
      <p className="fos-eyebrow text-fos-primary">Evidence check</p><h2 id="guide-sources" className="mt-2 text-xl font-extrabold">Evidence &amp; Sources</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{presentation.sources.slice(0, 4).map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer" className="flex h-full min-h-24 flex-col justify-between border-2 border-fos-ink/15 bg-fos-cream p-4 text-sm font-bold transition hover:border-fos-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25"><span>{source.title}<ExternalLink className="ml-2 inline h-4 w-4 text-fos-primary" aria-hidden="true" /></span><span className="mt-3 font-mono text-[0.65rem] uppercase text-fos-ink/65">{source.publisher} · checked {source.verifiedAt}</span><span className="sr-only"> Opens in a new tab.</span></a></li>)}</ul>
      <details className="mt-5 border-2 border-fos-ink/15 bg-fos-cream px-4 py-2"><summary className="min-h-11 cursor-pointer py-3 font-mono text-xs font-bold uppercase tracking-[0.06em] text-fos-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25">Methodology and mappings</summary><div className="pb-3 text-sm font-medium leading-6 text-fos-ink/70"><p>{presentation.program.cipTitle} (CIP {presentation.program.cip6}) is compared with the New York Fed category {presentation.pay.sourceCategory}. Related positions are reviewed CIP-to-SOC mappings, not observed graduate destinations.</p><p className="mt-2">Underemployment means working in a job that typically does not require a college degree. National evidence is not a prediction or a school-specific outcome.</p></div></details>
      <p className="mt-5 border-t border-fos-ink/15 pt-4 text-sm leading-6 text-fos-ink/65">Future of STEM is independent and is not endorsed by {presentation.program.schoolName}. Program and national evidence are reviewed separately.</p>
    </section>
  );
}

function guideContents(isClemson: boolean) {
  return [
    { label: "About this major", href: "#about-this-major-title" },
    { label: "Careers and pay", href: "#at-a-glance-title" },
    isClemson
      ? { label: "Before you choose", href: "#before-you-choose-title" }
      : { label: "What may appeal", href: "#decision-positive-title" },
    { label: "Sources", href: isClemson ? "#clemson-guide-sources" : "#guide-sources" },
  ];
}

function formatLocations(locations: readonly string[]) {
  if (locations.length === 0) return "See official program page";
  if (locations.length <= 3) return locations.join(", ");
  return `${locations.slice(0, 2).join(", ")} + ${locations.length - 2} more`;
}
