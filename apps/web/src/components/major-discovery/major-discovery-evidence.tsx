import {
  BriefcaseBusiness,
  CircleDollarSign,
  ExternalLink,
  HeartHandshake,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import {
  canRenderEvidenceValue,
  getEvidenceMatchLabel,
  getEvidenceStatus,
  type MajorDiscoveryPresentation,
  type MajorEvidenceClaim,
} from "@/content/major-discovery-presentation";
import { cn } from "@/lib/utils";

export function ProgramFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 border-b-2 border-fos-ink/10 p-3 odd:sm:border-r-2 [&:nth-last-child(-n+2)]:sm:border-b-0">
      <dt className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.08em] text-fos-ink/70">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm font-extrabold leading-5 text-fos-ink">{value}</dd>
    </div>
  );
}

function EvidenceBadge({ children }: { children: string }) {
  return (
    <span className="inline-flex border border-fos-ink/20 bg-white px-2 py-1 font-mono text-[0.58rem] font-bold uppercase tracking-[0.055em] text-fos-ink/70">
      {children}
    </span>
  );
}

function ExternalEvidenceLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-11 items-center gap-1.5 py-2 text-xs font-bold text-fos-primary underline decoration-2 underline-offset-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25"
    >
      {children}
      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function EvidenceBlockHeading({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 shrink-0 text-fos-primary" aria-hidden="true" />
      <h3 className="text-sm font-extrabold text-fos-ink">{children}</h3>
    </div>
  );
}

function RelatedPositionsBlock({ presentation }: { presentation: MajorDiscoveryPresentation }) {
  const positions = presentation.positions.filter((position) => getEvidenceStatus(position) === "verified");

  return (
    <section className="min-w-0 bg-fos-cream p-3" aria-labelledby="related-positions-title">
      <EvidenceBlockHeading icon={BriefcaseBusiness}>
        <span id="related-positions-title">Related positions</span>
      </EvidenceBlockHeading>
      <ul className="mt-2 divide-y divide-fos-ink/10">
        {positions.map((position) => (
          <li key={position.id}>
            <a
              href={position.href}
              target="_blank"
              rel="noreferrer"
              className="group block min-h-11 py-1 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25"
            >
              <span className="flex items-start justify-between gap-2 text-xs font-extrabold leading-5 text-fos-ink group-hover:text-fos-primary">
                <span>{position.title}</span>
                <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </span>
              <span className="block line-clamp-1 text-[0.7rem] font-medium leading-4 text-fos-ink/70">
                {position.taskSummary}
              </span>
              <span className="sr-only"> {position.preparation}.</span>
              <span className="sr-only"> Opens a My Next Move occupation profile in a new tab.</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-2">
        <EvidenceBadge>Mapped occupation</EvidenceBadge>
      </div>
    </section>
  );
}

function NationalPayBlock({ presentation }: { presentation: MajorDiscoveryPresentation }) {
  const metric = presentation.pay;
  const canRender = Boolean(metric.value) && canRenderEvidenceValue(metric);

  return (
    <section className="min-w-0 bg-white p-3" aria-labelledby="national-pay-title">
      <EvidenceBlockHeading icon={CircleDollarSign}>
        <span id="national-pay-title">National pay</span>
      </EvidenceBlockHeading>
      {canRender ? (
        <p className="mt-3 font-mono text-2xl font-extrabold tabular-nums text-fos-ink">{metric.value}</p>
      ) : (
        <p className="mt-3 text-xs font-semibold leading-5 text-fos-ink/65">
          No comparable national pay benchmark found.
        </p>
      )}
      <p className="mt-1 text-[0.7rem] font-semibold leading-4 text-fos-ink/70">
        Median for full-time U.S. graduates ages 22–27 · 2024
      </p>
      <p className="mt-2 break-words text-[0.7rem] font-medium leading-4 text-fos-ink/65">
        New York Fed category: {metric.sourceCategory}
      </p>
      <div className="mt-2">
        <EvidenceBadge>{getEvidenceMatchLabel(metric.evidenceMatch)}</EvidenceBadge>
      </div>
    </section>
  );
}

function NationalOutcomesBlock({ presentation }: { presentation: MajorDiscoveryPresentation }) {
  const metrics = [
    presentation.nationalOutcomes.unemployment,
    presentation.nationalOutcomes.underemployment,
    presentation.nationalOutcomes.graduateDegreeShare,
  ];

  return (
    <section className="min-w-0 bg-white p-3" aria-labelledby="national-outcomes-title">
      <EvidenceBlockHeading icon={TrendingUp}>
        <span id="national-outcomes-title">Generalized outcomes</span>
      </EvidenceBlockHeading>
      <dl className="mt-3 divide-y divide-fos-ink/10">
        {metrics.map((metric) => (
          <div key={metric.id} className="flex min-w-0 items-baseline justify-between gap-3 py-1.5 first:pt-0">
            <dt className="min-w-0 text-[0.7rem] font-semibold leading-4 text-fos-ink/70">{metric.label}</dt>
            <dd className="shrink-0 font-mono text-sm font-extrabold tabular-nums text-fos-ink">
              {canRenderEvidenceValue(metric) ? metric.value : "Updating"}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-2">
        <EvidenceBadge>{getEvidenceMatchLabel(presentation.pay.evidenceMatch)}</EvidenceBadge>
      </div>
    </section>
  );
}

function SatisfactionBlock({ presentation }: { presentation: MajorDiscoveryPresentation }) {
  const signal = presentation.satisfaction.degreeExperience;
  const canRender = signal ? canRenderEvidenceValue(signal) : false;

  return (
    <section className="min-w-0 bg-fos-cream p-3" aria-labelledby="satisfaction-signals-title">
      <EvidenceBlockHeading icon={HeartHandshake}>
        <span id="satisfaction-signals-title">Satisfaction signals</span>
      </EvidenceBlockHeading>
      {signal && canRender ? (
        <>
          <p className="mt-3 font-mono text-2xl font-extrabold tabular-nums text-fos-ink">
            {signal.score}/{signal.scale}
          </p>
          <p className="mt-1 text-[0.7rem] font-semibold leading-4 text-fos-ink/70">
            Degree experience · {signal.respondentCount} respondents
          </p>
          <p className="mt-1 text-[0.68rem] font-medium leading-4 text-fos-ink/70">
            Limited self-selected survey; collection dates are not published.
          </p>
        </>
      ) : (
        <p className="mt-3 text-xs font-semibold leading-5 text-fos-ink/65">
          {presentation.satisfaction.missingMessage}
        </p>
      )}
      <div className="mt-2">
        <EvidenceBadge>{signal && canRender ? "Limited survey" : "No reliable rating"}</EvidenceBadge>
      </div>
    </section>
  );
}

function EvidenceDetails({ presentation }: { presentation: MajorDiscoveryPresentation }) {
  const signal = presentation.satisfaction.degreeExperience;

  return (
    <details className="border-t border-fos-ink/15 bg-white px-3">
      <summary className="min-h-11 cursor-pointer py-3 text-xs font-bold text-fos-primary underline decoration-2 underline-offset-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-fos-primary/25">
        Explore pay, satisfaction, and definitions
      </summary>
      <div className="grid gap-4 pb-3 text-[0.7rem] font-medium leading-4 text-fos-ink/70 sm:grid-cols-2">
        <div>
          <p>
            Underemployment means working in a job that does not usually require a degree. Position pay is occupation context, not earnings for this major.
          </p>
          <ul className="mt-1">
            {presentation.positions.map((position) => (
              <li key={position.id}>
                <ExternalEvidenceLink href={position.href}>Pay for {position.title}</ExternalEvidenceLink>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p>Role satisfaction describes named occupations, not all graduates of this major.</p>
          {signal && canRenderEvidenceValue(signal) ? (
            <ExternalEvidenceLink href={signal.sourceUrl}>View degree survey</ExternalEvidenceLink>
          ) : null}
          <ul>
            {presentation.satisfaction.roleLinks.map((role) => (
              <li key={role.socCode}>
                <ExternalEvidenceLink href={`https://www.careerexplorer.com/careers/?search=${encodeURIComponent(role.title)}`}>
                  Explore {role.title}
                </ExternalEvidenceLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  );
}

export function NationalEvidenceSheet({
  presentation,
  afterHeader,
}: {
  presentation: MajorDiscoveryPresentation;
  afterHeader?: React.ReactNode;
}) {
  return (
    <section aria-labelledby="at-a-glance-title">
      <p className="fos-eyebrow text-fos-primary">Decision snapshot</p>
      <h2 id="at-a-glance-title" className="mt-1 text-2xl font-extrabold text-fos-ink">
        At a Glance: National Evidence
      </h2>
      <p className="mt-1 text-sm font-medium leading-5 text-fos-ink/70">
        National evidence for related fields and occupations. It describes groups, not what will happen to one student.
      </p>

      {afterHeader}

      <div className="mt-3 overflow-hidden border-2 border-fos-ink/20 bg-fos-ink/15 shadow-[3px_3px_0_rgba(22,33,31,0.08)]">
        <div className="grid min-w-0 gap-px sm:grid-cols-2">
          <RelatedPositionsBlock presentation={presentation} />
          <NationalPayBlock presentation={presentation} />
          <NationalOutcomesBlock presentation={presentation} />
          <SatisfactionBlock presentation={presentation} />
        </div>
        <EvidenceDetails presentation={presentation} />
        <p className="border-t border-fos-ink/15 bg-white px-3 py-2 text-[0.7rem] font-semibold leading-5 text-fos-ink/65 sm:col-span-2">
          Evidence, not a prediction · Program CIP {presentation.program.cipStatus === "candidate" ? "candidate " : ""}{presentation.program.cip6} · National category {presentation.pay.sourceCategory} · Checked August 2026
        </p>
      </div>
    </section>
  );
}

export function DecisionSignalCard({
  title,
  claims,
  emptyState,
  icon: Icon,
  tone,
}: {
  title: string;
  claims: MajorEvidenceClaim[];
  emptyState?: string;
  icon: LucideIcon;
  tone: "positive" | "caution";
}) {
  const styles =
    tone === "positive"
      ? "border-[#2c8b6f]/35 bg-[#f3fbf7] text-[#1f5f4c]"
      : "border-fos-red/30 bg-[#fff7ef] text-fos-red";

  return (
    <section className={cn("border-2 p-5 md:p-6", styles)} aria-labelledby={`decision-${tone}-title`}>
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        <h2 id={`decision-${tone}-title`} className="text-xl font-extrabold text-fos-ink">
          {title}
        </h2>
      </div>
      <ul className="mt-4 grid gap-3">
        {claims.slice(0, 3).map((claim) => (
          <li
            key={claim.id}
            className="grid min-w-0 grid-cols-[12px_minmax(0,1fr)] gap-3 text-sm font-semibold leading-6 text-fos-ink/75"
          >
            <span className="mt-2 h-2 w-2 border border-current bg-current" aria-hidden="true" />
            <span className="break-words">{claim.displayValue}</span>
          </li>
        ))}
      </ul>
      {claims.length === 0 && emptyState ? (
        <p className="mt-4 border-2 border-dashed border-current/25 bg-white/60 p-4 text-sm font-semibold leading-6 text-fos-ink/65">
          {emptyState}
        </p>
      ) : null}
    </section>
  );
}
