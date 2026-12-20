import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  CircleDollarSign,
  ExternalLink,
  GitCompareArrows,
  HeartHandshake,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import {
  canRenderEvidenceValue,
  getEvidenceMatchLabel,
  type MajorDiscoveryPresentation,
} from "@/content/multi-school-major-presentation";
import styles from "@/components/major-discovery/multi-school-major-guide.module.css";
import { cn } from "@/lib/utils";

const sourceUrl = (presentation: MajorDiscoveryPresentation, sourceId: string) =>
  presentation.sources.find((source) => source.id === sourceId)?.url;

function SourceLink({ href, children, compact = false, ariaLabel }: { href: string | undefined; children: React.ReactNode; compact?: boolean; ariaLabel?: string }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={ariaLabel} className={cn("inline-flex min-h-11 items-center gap-1.5 py-2 text-[0.7rem] font-bold text-fos-primary underline decoration-2 underline-offset-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25", compact && "lg:min-h-7 lg:py-0.5")}>
      {children}<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Heading({ icon: Icon, id, children }: { icon: LucideIcon; id: string; children: React.ReactNode }) {
  return <div className="flex items-center gap-2"><Icon className="h-4 w-4 shrink-0 text-fos-primary" aria-hidden="true" /><h3 id={id} className="text-sm font-extrabold">{children}</h3></div>;
}

function Badge({ children }: { children: string }) {
  return <span className="inline-flex border border-fos-ink/20 bg-white px-2 py-1 font-mono text-[0.58rem] font-bold uppercase tracking-[0.055em] text-fos-ink/70">{children}</span>;
}

function RelatedMajorsPanel({ presentation, compact = false }: { presentation: MajorDiscoveryPresentation; compact?: boolean }) {
  return (
    <section className={cn("min-w-0 bg-fos-cream p-3", compact && "lg:p-2")} aria-labelledby="related-clemson-majors-title">
      <Heading icon={GitCompareArrows} id="related-clemson-majors-title">Related Clemson majors</Heading>
      <ul className={cn("mt-2 divide-y divide-fos-ink/10", compact && "lg:mt-1")}>
        {presentation.relatedMajors.map((major) => (
          <li key={major.id}>
            <Link href={major.href} className={cn("group flex min-h-11 items-center justify-between gap-3 py-1 text-xs font-extrabold leading-4 hover:text-fos-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25", compact && "lg:min-h-10 lg:py-0.5")}>
              <span>{major.title}</span><ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-1"><Badge>3 Clemson guides</Badge></div>
    </section>
  );
}

export function MultiSchoolEvidenceSheet({ presentation, afterHeader }: { presentation: MajorDiscoveryPresentation; afterHeader?: React.ReactNode }) {
  const onetUrl = sourceUrl(presentation, presentation.positions[0]?.sourceIds[0] ?? "");
  const nyFedUrl = sourceUrl(presentation, presentation.pay.sourceIds[0] ?? "");
  const compact = presentation.schoolId === "clemson";
  return (
    <section aria-labelledby="at-a-glance-title">
      <p className="fos-eyebrow text-fos-primary">Decision snapshot</p>
      <h2 id="at-a-glance-title" className={cn("mt-1 text-2xl font-extrabold", compact && "lg:text-xl")}>At a Glance: National Evidence</h2>
      <p className={cn("mt-1 text-sm font-medium leading-5 text-fos-ink/70", compact && "lg:text-xs lg:leading-4", compact && styles.evidenceSheetIntro)}>National evidence for related fields and occupations. It describes groups, not what will happen to one student.</p>
      {afterHeader}
      <div className={cn("mt-3 overflow-hidden border-2 border-fos-ink/20 bg-fos-ink/15 shadow-[3px_3px_0_rgba(22,33,31,0.08)]", compact && "lg:mt-2", compact && styles.evidenceBox)}>
        <div className="grid min-w-0 gap-px sm:grid-cols-2">
          <section className={cn("min-w-0 bg-fos-cream p-3", compact && "lg:p-2")} aria-labelledby="related-positions-title">
            <Heading icon={BriefcaseBusiness} id="related-positions-title">{compact ? "Most common positions" : "Related positions"}</Heading>
            <ul className={cn("mt-2 divide-y divide-fos-ink/10", compact && "lg:mt-1")}>{presentation.positions.map((position) => <li key={position.id}><a href={position.href} target="_blank" rel="noreferrer" className={cn("group block min-h-11 py-1 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25", compact && "lg:min-h-10 lg:py-0.5")}><span className="flex items-start justify-between gap-2 text-xs font-extrabold leading-5 group-hover:text-fos-primary"><span>{position.title}</span><ExternalLink className="mt-1 h-3.5 w-3.5" aria-hidden="true" /></span><span className="block text-[0.7rem] font-medium leading-4 text-fos-ink/70">{position.taskSummary}</span><span className="sr-only"> {position.preparation}. Opens an occupation profile in a new tab.</span></a></li>)}</ul>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
              <Badge>{compact ? "Observed national field" : "Mapped occupation"}</Badge>
              {compact ? presentation.onetMajorMapUrl ? (
                <SourceLink href={presentation.onetMajorMapUrl} compact ariaLabel={`More O*NET careers for ${presentation.program.officialName}`}>More careers for this major</SourceLink>
              ) : <span className="py-2 text-[0.66rem] font-semibold text-fos-ink/60 lg:py-0.5">No direct O*NET major map</span> : (
                <SourceLink href={onetUrl}>O*NET mapping</SourceLink>
              )}
            </div>
          </section>

          <section className={cn("min-w-0 bg-white p-3", compact && "lg:p-2")} aria-labelledby="national-pay-title">
            <Heading icon={CircleDollarSign} id="national-pay-title">National pay</Heading>
            <p className={cn("mt-3 font-mono text-2xl font-extrabold tabular-nums", compact && "lg:mt-2")}>{canRenderEvidenceValue(presentation.pay) ? presentation.pay.value : "Not available"}</p>
            <p className="mt-1 text-[0.7rem] font-semibold leading-4 text-fos-ink/70">Median for full-time U.S. graduates ages 22–27 · 2024</p>
            <p className="mt-2 break-words text-[0.7rem] font-medium leading-4 text-fos-ink/65">New York Fed category: {presentation.pay.sourceCategory}</p>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2"><Badge>{getEvidenceMatchLabel(presentation.pay.evidenceMatch)}</Badge><SourceLink href={nyFedUrl} compact={compact}>Pay source</SourceLink></div>
          </section>

          <section className={cn("min-w-0 bg-white p-3", compact && "lg:p-2")} aria-labelledby="national-outcomes-title">
            <Heading icon={TrendingUp} id="national-outcomes-title">Generalized outcomes</Heading>
            <dl className={cn("mt-3 divide-y divide-fos-ink/10", compact && "lg:mt-2")}>{[
              presentation.nationalOutcomes.unemployment,
              presentation.nationalOutcomes.underemployment,
              presentation.nationalOutcomes.graduateDegreeShare,
            ].map((metric) => <div key={metric.id} className="flex min-w-0 items-baseline justify-between gap-3 py-1.5 first:pt-0"><dt className="text-[0.7rem] font-semibold leading-4 text-fos-ink/70">{metric.label}</dt><dd className="font-mono text-sm font-extrabold tabular-nums">{canRenderEvidenceValue(metric) ? metric.value : "Updating"}</dd></div>)}</dl>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2"><Badge>{getEvidenceMatchLabel(presentation.pay.evidenceMatch)}</Badge><SourceLink href={nyFedUrl}>Outcome source</SourceLink></div>
          </section>

          {presentation.schoolId === "clemson" ? <RelatedMajorsPanel presentation={presentation} compact /> : (
            <section className="min-w-0 bg-fos-cream p-3" aria-labelledby="satisfaction-signals-title">
              <Heading icon={HeartHandshake} id="satisfaction-signals-title">Satisfaction signals</Heading>
              <p className="mt-3 text-xs font-semibold leading-5 text-fos-ink/65">{presentation.satisfaction.missingMessage}</p>
              <p className="mt-1 text-[0.68rem] font-medium leading-4 text-fos-ink/70">No score is substituted from a different school, major, or occupation.</p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2"><Badge>No reliable rating</Badge><SourceLink href={presentation.satisfaction.roleLinks[0]?.href}>Explore role context</SourceLink></div>
            </section>
          )}
        </div>
        <div className={cn(compact && "lg:grid lg:grid-cols-[max-content_minmax(0,1fr)]", compact && styles.evidenceFooter)}>
          <details className="border-t border-fos-ink/15 bg-white px-3"><summary className={cn("min-h-11 cursor-pointer py-3 text-xs font-bold text-fos-primary underline decoration-2 underline-offset-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25", compact && styles.evidenceFooterSummary)}>How to read these numbers</summary><div className="grid gap-3 pb-3 text-[0.7rem] font-medium leading-4 text-fos-ink/70 sm:grid-cols-2"><p>Underemployment means working in a job that typically does not require a college degree. It is not a measure of job quality for one person.</p><p>Major pay comes from a national major category. Position profiles describe related work and never replace the major-level benchmark.</p></div></details>
          <p className={cn("border-t border-fos-ink/15 bg-white px-3 py-2 text-[0.7rem] font-semibold leading-5 text-fos-ink/65", compact && "lg:flex lg:items-center lg:border-l", compact && styles.evidenceNote)}>Evidence, not a prediction · Reviewed CIP {presentation.program.cip6} · National category {presentation.pay.sourceCategory} · Checked August 2026</p>
        </div>
      </div>
    </section>
  );
}
