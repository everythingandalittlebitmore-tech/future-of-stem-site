"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Cpu,
  FlaskConical,
  Hammer,
  Microscope,
  Search,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getMajorGuidePublicationRecord } from "@/content/major-guide-publication";
import { majorGuideDraftCopy } from "@/content/public-copy";
import { verifiedContentSources } from "@/content/source-registry";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import {
  clemsonStemMajors,
  getStemCategory,
  stemCategories,
  type ClemsonStemMajor,
  type StemCategory,
} from "@/lib/clemson-stem-majors";

const categoryConfig: Record<
  StemCategory,
  {
    eyebrow: string;
    line: string;
    icon: LucideIcon;
    bg: string;
    accent: string;
    text: string;
  }
> = {
  Science: {
    eyebrow: "Labs, life, matter",
    line: "Biology, chemistry, physics, geology, and scientific research paths.",
    icon: FlaskConical,
    bg: "#f1f8f4",
    accent: "#2c8b6f",
    text: "#1f5f4c",
  },
  Technology: {
    eyebrow: "Software, systems, AI",
    line: "Computing majors, programming, data, systems, and product work.",
    icon: Cpu,
    bg: "#f4f0fa",
    accent: "#522d80",
    text: "#432568",
  },
  Engineering: {
    eyebrow: "Design, build, test",
    line: "Engineering disciplines, physical systems, devices, and infrastructure.",
    icon: Wrench,
    bg: "#fff3e9",
    accent: "#f56600",
    text: "#964200",
  },
  Math: {
    eyebrow: "Models, proof, data",
    line: "Math, statistics, modeling, analytics, and quantitative pathways.",
    icon: Calculator,
    bg: "#eef5fa",
    accent: "#2f7fa1",
    text: "#255f78",
  },
};

const categoryIcons: Record<StemCategory, LucideIcon> = {
  Science: Microscope,
  Technology: Cpu,
  Engineering: Hammer,
  Math: Calculator,
};

export function MajorDiscoveryApp() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<StemCategory | "All">("All");

  // The open guide lives in the URL (?major=slug) so back/forward and sharing work.
  const majorParam = searchParams.get("major");
  const selectedMajor = majorParam
    ? clemsonStemMajors.find((major) => major.id === majorParam) ?? null
    : null;

  function openMajor(major: ClemsonStemMajor) {
    router.push(`/stem-majors?major=${encodeURIComponent(major.id)}`);
  }

  function closeMajor() {
    router.push("/stem-majors");
  }

  const countsByCategory = useMemo(() => {
    return stemCategories.reduce(
      (counts, category) => ({
        ...counts,
        [category]: clemsonStemMajors.filter((major) => getStemCategory(major) === category).length,
      }),
      {} as Record<StemCategory, number>,
    );
  }, []);

  const filteredMajors = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return clemsonStemMajors
      .filter((major) => {
        const category = getStemCategory(major);
        const matchesCategory = selectedCategory === "All" || category === selectedCategory;
        const searchText = [
          major.name,
          major.area,
          category,
          major.summary,
          major.description,
          ...major.sampleClasses,
          ...major.careerPaths,
        ]
          .join(" ")
          .toLowerCase();

        return matchesCategory && (normalizedQuery.length === 0 || searchText.includes(normalizedQuery));
      })
      .sort((first, second) => first.name.localeCompare(second.name));
  }, [query, selectedCategory]);

  if (selectedMajor) {
    return <MajorDraftView major={selectedMajor} onBack={closeMajor} />;
  }

  return (
    <main className="flex min-h-screen flex-col overflow-x-hidden bg-fos-paper text-fos-ink">
      <SiteHeader cta={{ label: "Ask Future of STEM", href: "/ask?school=clemson" }} />

      <section className="relative flex-1">
        <div className="pointer-events-none absolute inset-0 h-[420px] fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />

        <div className="relative mx-auto max-w-[1248px] px-5 pb-16 pt-10 md:px-8 md:pt-14">
          <div>
            <p className="fos-eyebrow text-fos-primary">Future of STEM major finder</p>
            <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <h1 className="text-[clamp(2.35rem,6vw,3.9rem)] font-extrabold leading-[0.95] tracking-tight text-fos-ink">
                  Major Discovery
                </h1>
                <p className="mt-3 max-w-2xl border-l-4 border-fos-gold pl-4 text-[1rem] font-medium leading-7 text-fos-ink/70">
                  Choose Science, Technology, Engineering, or Math, then scan the side-by-side major cards.
                </p>
              </div>
              <p className="font-mono text-sm font-bold text-fos-ink/60">
                <span className="text-fos-ink">{filteredMajors.length}</span>{" "}
                {selectedCategory === "All" ? "STEM majors" : `${selectedCategory} majors`}
              </p>
            </div>
          </div>

          <div className="mt-9 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:max-w-[720px]" role="group" aria-label="Filter by STEM category">
              {stemCategories.map((category) => (
                <StemSegmentButton
                  key={category}
                  category={category}
                  count={countsByCategory[category]}
                  active={selectedCategory === category}
                  onClick={() => setSelectedCategory(selectedCategory === category ? "All" : category)}
                />
              ))}
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto lg:justify-end">
              {selectedCategory !== "All" || query.trim() ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("All");
                    setQuery("");
                  }}
                  className="h-11 shrink-0 border-2 border-fos-ink/70 bg-white px-4 font-mono text-xs font-bold uppercase tracking-[0.08em] text-fos-ink transition hover:-translate-y-0.5 hover:border-fos-ink hover:shadow-[3px_3px_0_rgba(22,33,31,0.18)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25"
                >
                  All majors
                </button>
              ) : null}
              <label className="relative block w-full sm:w-[320px]">
                <span className="sr-only">Search majors</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search majors, classes, or careers…"
                  className="h-11 w-full border-2 border-fos-ink/70 bg-white px-4 pr-11 text-[15px] font-medium text-fos-ink outline-none transition placeholder:text-fos-ink/70 focus:border-fos-primary focus:ring-3 focus:ring-fos-primary/15"
                />
                <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fos-ink/70" aria-hidden="true" />
              </label>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {filteredMajors.map((major) => (
              <MajorCard key={major.id} major={major} onOpen={() => openMajor(major)} />
            ))}
          </div>

          {filteredMajors.length === 0 ? (
            <div className="mt-6 border-2 border-dashed border-fos-ink/25 bg-white p-8 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-fos-red" aria-hidden="true" />
              <h2 className="mt-4 text-2xl font-bold text-fos-ink">No majors match that search.</h2>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-4 font-mono text-sm font-bold uppercase tracking-[0.06em] text-fos-primary underline-offset-4 hover:underline"
              >
                Clear search
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

function StemSegmentButton({
  category,
  count,
  active,
  onClick,
}: {
  category: StemCategory;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  const config = categoryConfig[category];
  const Icon = config.icon;

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "group flex h-14 min-w-0 items-center justify-between gap-3 border-2 px-4 text-sm font-bold transition duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25",
        active
          ? "border-fos-ink bg-fos-ink text-fos-cream shadow-[4px_4px_0_rgba(22,33,31,0.28)]"
          : "border-fos-ink/25 bg-white text-fos-ink/70 hover:-translate-y-0.5 hover:border-fos-ink hover:text-fos-ink hover:shadow-[3px_3px_0_rgba(22,33,31,0.16)]",
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <Icon className="h-4 w-4 shrink-0" style={{ color: active ? "#fdf8ee" : config.accent }} aria-hidden="true" />
        <span className="truncate">{category}</span>
      </span>
      <span
        className={cn(
          "rounded-full px-2 py-0.5 font-mono text-[0.68rem]",
          active ? "bg-white/16 text-white/85" : "bg-fos-mint/60 text-fos-ink/70",
        )}
      >
        {count}
      </span>
    </button>
  );
}

function MajorCard({ major, onOpen }: { major: ClemsonStemMajor; onOpen: () => void }) {
  const category = getStemCategory(major);
  const Icon = categoryIcons[category];
  const config = categoryConfig[category];
  const visual = getMajorVisual(major);

  return (
    <article className="min-w-0">
      <button
        type="button"
        onClick={onOpen}
        className="group flex h-[260px] w-full flex-col overflow-hidden border-2 border-fos-ink/15 bg-white p-8 text-left shadow-[4px_4px_0_rgba(22,33,31,0.08)] transition duration-200 hover:-translate-y-1 hover:border-fos-ink hover:shadow-[7px_7px_0_rgba(22,33,31,0.18)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25"
      >
        <div className="flex min-w-0 items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-fos-ink/80 shadow-[2px_2px_0_rgba(22,33,31,0.3)]"
              style={{ background: visual.background }}
            >
              <Icon className="h-6 w-6 text-white drop-shadow-sm" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="line-clamp-2 text-[1.28rem] font-extrabold leading-tight tracking-tight text-fos-ink">{major.name}</h2>
              <p className="mt-1 truncate font-mono text-[0.7rem] font-bold uppercase tracking-[0.1em]" style={{ color: config.text }}>
                {category} / {major.area}
              </p>
            </div>
          </div>
          <span className="inline-flex h-10 shrink-0 items-center gap-2 border-2 border-fos-ink/20 bg-fos-cream px-3.5 font-mono text-xs font-bold uppercase tracking-[0.04em] text-fos-ink transition group-hover:border-fos-primary group-hover:text-fos-primary">
            View sources
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </div>

        <p className="mt-6 line-clamp-3 min-h-[72px] text-[1.02rem] font-medium leading-6 text-fos-ink/65">{major.summary}</p>

        <div className="mt-auto flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2 pt-5 font-mono text-xs font-bold uppercase tracking-[0.03em] text-fos-ink/70">
          <span>{major.degreeType}</span>
          <span className="h-1 w-1 rounded-full bg-fos-ink/25" aria-hidden="true" />
          <span className="truncate">Guide in review</span>
          <span className="h-1 w-1 rounded-full bg-fos-ink/25" aria-hidden="true" />
          <span className="truncate">{major.area}</span>
        </div>
      </button>
    </article>
  );
}

function getMajorVisual(major: ClemsonStemMajor) {
  const category = getStemCategory(major);
  const config = categoryConfig[category];
  const categoryStops: Record<StemCategory, string> = {
    Science: `radial-gradient(circle at 78% 22%, rgba(255,255,255,0.58), transparent 0 18%, transparent 28%), linear-gradient(135deg, ${config.accent} 0%, #8fcf9f 52%, #f6d36d 100%)`,
    Technology: `radial-gradient(circle at 78% 22%, rgba(255,255,255,0.52), transparent 0 18%, transparent 28%), linear-gradient(135deg, #0f766e 0%, #244c72 58%, ${config.accent} 100%)`,
    Engineering: `radial-gradient(circle at 78% 22%, rgba(255,255,255,0.5), transparent 0 18%, transparent 28%), linear-gradient(135deg, ${config.accent} 0%, #d9372f 45%, #263f3a 100%)`,
    Math: `radial-gradient(circle at 78% 22%, rgba(255,255,255,0.48), transparent 0 18%, transparent 28%), linear-gradient(135deg, #255f78 0%, ${config.accent} 48%, #77c8b6 100%)`,
  };

  return { background: categoryStops[category] };
}

function MajorDraftView({ major, onBack }: { major: ClemsonStemMajor; onBack: () => void }) {
  const publication = getMajorGuidePublicationRecord(major.id);
  const sourceIds = publication?.sourceIds ?? [];
  const sources = verifiedContentSources.filter((source) => sourceIds.includes(source.id));

  return (
    <main className="flex min-h-screen flex-col overflow-x-hidden bg-fos-paper text-fos-ink">
      <SiteHeader cta={{ label: "Ask Future of STEM", href: `/ask?school=clemson&major=${encodeURIComponent(major.name)}` }} />
      <section className="relative flex-1">
        <div className="pointer-events-none absolute inset-0 h-[360px] fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl px-5 pb-16 pt-6 md:px-8 md:pt-10">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-11 items-center gap-2 border-2 border-fos-ink/25 bg-white px-4 font-mono text-xs font-bold uppercase tracking-[0.06em] text-fos-ink transition hover:-translate-x-1 hover:border-fos-ink focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to majors
          </button>
          <div className="mt-8 border-2 border-fos-ink/70 bg-white p-6 shadow-[6px_6px_0_rgba(22,33,31,0.14)] md:p-8">
            <p className="fos-eyebrow text-fos-red">{majorGuideDraftCopy.label}</p>
            <h1 className="mt-3 text-[clamp(2.3rem,7vw,4.6rem)] font-extrabold leading-[0.95] tracking-tight">{major.name}</h1>
            <p className="mt-5 max-w-2xl border-l-4 border-fos-gold pl-4 text-lg leading-8 text-fos-ink/75">{majorGuideDraftCopy.summary}</p>
            {sources.length > 0 ? (
              <section className="mt-8" aria-labelledby="draft-official-sources">
                <h2 id="draft-official-sources" className="text-xl font-extrabold">Official sources available now</h2>
                <ul className="mt-4 space-y-3">
                  {sources.map((source) => (
                    <li key={source.id}>
                      <a href={source.url} target="_blank" rel="noreferrer" className="font-bold text-fos-primary underline underline-offset-4">{source.title}</a>
                      <p className="mt-1 text-sm text-fos-ink/65">{source.publisher} - reviewed {source.verifiedAt}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            <p className="mt-8 text-sm leading-6 text-fos-ink/65">Future of STEM is independent and is not affiliated with or endorsed by Clemson University.</p>
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
