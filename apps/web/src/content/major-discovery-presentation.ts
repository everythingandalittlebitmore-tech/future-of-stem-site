import {
  getMajorProgramDescription,
  majorProgramSnapshotRelease,
  majorProgramSnapshots,
  type MajorCurriculumLink,
} from "@/content/major-program-snapshots";
import {
  getMajorGuidePublicationRecord,
  type MajorGuidePublicationRecord,
} from "@/content/major-guide-publication";
import {
  majorNationalEvidence,
  myNextMoveUrl,
  nationalEvidenceRelease,
  nationalMajorOutcomes,
  occupationEvidenceRelease,
  type EvidenceMatch,
  type EvidenceQuality,
  type MetricKind,
} from "@/content/major-discovery-evidence-data";
import {
  verifiedContentSources,
  type VerifiedContentSource,
} from "@/content/source-registry";
import {
  clemsonStemMajors,
  getStemCategory,
  type ClemsonStemMajor,
} from "@/lib/clemson-stem-majors";

export type MajorEvidenceStatus =
  | "verified"
  | "in-review"
  | "not-reported"
  | "unsupported"
  | "suppressed"
  | "small-sample"
  | "stale"
  | "not-comparable"
  | "not-applicable"
  | "retired";

export interface MajorEvidenceClaim {
  id: string;
  fieldKey: string;
  subject: string;
  evidenceType: "direct" | "derived";
  derivationInputs?: string[];
  evidenceMatch?: EvidenceMatch;
  evidenceQuality?: EvidenceQuality;
  metricKind?: MetricKind;
  institution?: string;
  program?: string;
  credential?: string;
  cipCode?: string;
  socCode?: string;
  sourceCategory?: string;
  geography?: string;
  population?: string;
  cohort?: string;
  period?: string;
  displayValue?: string;
  status: MajorEvidenceStatus;
  sourceIds: string[];
  sourceLocator?: string;
  scope: string;
  limitations?: string;
  owner: string;
  reviewedBy?: string;
  verifiedAt?: string;
  reviewBy?: string;
}

export interface MajorEvidenceMetric extends MajorEvidenceClaim {
  label: string;
  value?: string;
  context: string;
}

export interface RelatedPosition extends MajorEvidenceClaim {
  title: string;
  taskSummary: string;
  preparation: string;
  href: string;
}

export interface SatisfactionSignal extends MajorEvidenceClaim {
  score: number;
  scale: number;
  respondentCount: number;
  sourceUrl: string;
}

export interface MajorSatisfactionPresentation {
  degreeExperience?: SatisfactionSignal;
  roleLinks: Pick<RelatedPosition, "title" | "href" | "socCode">[];
  missingMessage: string;
}

export interface MajorDiscoveryPresentation {
  majorId: string;
  category: ReturnType<typeof getStemCategory>;
  program: {
    officialName: string;
    degreeVariant: string;
    college: string;
    department: string;
    catalogLabel: string;
    cip6: string;
    cip4: string;
    cipStatus: "reviewed" | "candidate";
    askTrack: string;
    programPageUrl: string;
    curriculumLinks: MajorCurriculumLink[];
    sourceSlug: string;
  };
  description: MajorEvidenceClaim;
  positions: RelatedPosition[];
  pay: MajorEvidenceMetric;
  nationalOutcomes: {
    unemployment: MajorEvidenceMetric;
    underemployment: MajorEvidenceMetric;
    graduateDegreeShare: MajorEvidenceMetric;
  };
  satisfaction: MajorSatisfactionPresentation;
  appealClaims: MajorEvidenceClaim[];
  verificationPrompts: MajorEvidenceClaim[];
  sources: VerifiedContentSource[];
  publication?: MajorGuidePublicationRecord;
  askHref: string;
}

const CONTENT_OWNER = "Future of STEM content team";
const EVIDENCE_REVIEWER = "Future of STEM evidence council";
const NYFED_SOURCE_ID = nationalEvidenceRelease.sourceId;
const ONET_SOURCE_ID = occupationEvidenceRelease.sourceId;
const SATISFACTION_SOURCE_ID = "careerexplorer-computer-science-satisfaction";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const departmentByMajorId: Record<string, string> = {
  "computer-science": "School of Computing",
  "computer-information-systems": "School of Computing",
  "computer-engineering": "Holcombe Department of Electrical and Computer Engineering",
  "electrical-engineering": "Holcombe Department of Electrical and Computer Engineering",
  "mechanical-engineering": "Department of Mechanical Engineering",
  "civil-engineering": "Glenn Department of Civil Engineering",
  "chemical-engineering": "Department of Chemical and Biomolecular Engineering",
  bioengineering: "Department of Bioengineering",
  "environmental-engineering": "Department of Environmental Engineering and Earth Sciences",
  "industrial-engineering": "Department of Industrial Engineering",
  "materials-science-engineering": "Department of Materials Science and Engineering",
  "biological-sciences": "Department of Biological Sciences",
  genetics: "Department of Genetics and Biochemistry",
  microbiology: "Department of Biological Sciences",
  chemistry: "Department of Chemistry",
  physics: "Department of Physics and Astronomy",
  geology: "Department of Environmental Engineering and Earth Sciences",
  "mathematical-sciences": "School of Mathematical and Statistical Sciences",
};

const askTrackByMajorId: Record<string, string> = {
  "computer-science": "Computer Science",
  "computer-information-systems": "Computer Science",
  "computer-engineering": "Engineering",
  "electrical-engineering": "Engineering",
  "mechanical-engineering": "Engineering",
  "civil-engineering": "Engineering",
  "chemical-engineering": "Engineering",
  bioengineering: "Engineering",
  "environmental-engineering": "Environmental science",
  "industrial-engineering": "Engineering",
  "materials-science-engineering": "Engineering",
  "biological-sciences": "Biology",
  genetics: "Biology",
  microbiology: "Biology",
  chemistry: "Chemistry",
  physics: "Physics",
  geology: "Environmental science",
  "mathematical-sciences": "Math",
};

const appealCopyByMajorId: Record<string, string[]> = {
  bioengineering: [
    "Study connects engineering design with biology and human-health applications.",
    "Reviewed mappings span health technology, research, and quality systems.",
  ],
  "computer-science": [
    "Coursework spans programming, algorithms, software development, and computer systems.",
    "Reviewed mappings span software, data, and security work.",
  ],
  "mechanical-engineering": [
    "Study connects mechanics, energy systems, manufacturing, and machine design.",
    "Reviewed mappings span product, production, and aerospace systems.",
  ],
  chemistry: [
    "Coursework connects molecular theory, chemical analysis, and laboratory practice.",
    "Reviewed mappings span chemistry, materials, and forensic laboratory work.",
  ],
  "mathematical-sciences": [
    "The program spans pure, applied, statistical, and computational mathematics.",
    "Reviewed mappings span mathematics, statistics, and actuarial work.",
  ],
};

function sourceRecord(sourceId: string | undefined) {
  return sourceId
    ? verifiedContentSources.find((source) => source.id === sourceId)
    : undefined;
}

function sourceForKind(publication: MajorGuidePublicationRecord | undefined, kind: "program" | "career") {
  return publication?.sourceIds
    .map((sourceId) => sourceRecord(sourceId))
    .find((source) => {
      if (!source) return false;
      return kind === "program"
        ? source.school === "clemson"
        : source.publisher.includes("Bureau of Labor Statistics");
    });
}

function claimFromSource({
  id,
  fieldKey,
  displayValue,
  source,
  scope,
  limitations,
}: {
  id: string;
  fieldKey: string;
  displayValue?: string;
  source?: VerifiedContentSource;
  scope: string;
  limitations?: string;
}): MajorEvidenceClaim {
  return {
    id,
    fieldKey,
    subject: scope,
    evidenceType: "direct",
    displayValue,
    status: source?.status === "verified" ? "verified" : "in-review",
    sourceIds: source ? [source.id] : [],
    sourceLocator: source ? source.title : undefined,
    scope,
    limitations,
    owner: source?.owner ?? CONTENT_OWNER,
    verifiedAt: source?.verifiedAt,
    reviewBy: source?.reviewBy,
  };
}

function matchLabel(match: EvidenceMatch) {
  if (match === "exact") return "Exact national category";
  if (match === "closest-category") return "Closest national category";
  if (match === "broad-field") return "Broad field proxy";
  return "Mapped occupation";
}

function nationalMetric({
  major,
  id,
  label,
  metricKind,
  value,
  category,
  match,
  population,
}: {
  major: ClemsonStemMajor;
  id: string;
  label: string;
  metricKind: MetricKind;
  value: string;
  category: string;
  match: Exclude<EvidenceMatch, "mapped-occupation">;
  population: string;
}): MajorEvidenceMetric {
  return {
    id,
    label,
    fieldKey: metricKind,
    subject: `${category} national outcome`,
    evidenceType: "derived",
    derivationInputs: [`New York Fed ${category} row`, "Rounded for display"],
    evidenceMatch: match,
    evidenceQuality: "primary",
    metricKind,
    program: major.name,
    credential: major.degreeType,
    sourceCategory: category,
    geography: "United States",
    population,
    cohort: nationalEvidenceRelease.observationYear,
    period: `2024 data; released ${nationalEvidenceRelease.releaseDate}`,
    displayValue: value,
    value,
    status: "verified",
    sourceIds: [NYFED_SOURCE_ID],
    sourceLocator: `Outcomes by Major CSV, ${category} row`,
    scope: `${matchLabel(match)}: ${category}.`,
    limitations: "National group evidence is not a prediction for an individual student or a Clemson outcome.",
    context: `${category} · U.S. · 2024`,
    owner: CONTENT_OWNER,
    reviewedBy: EVIDENCE_REVIEWER,
    verifiedAt: nationalEvidenceRelease.verifiedAt,
    reviewBy: nationalEvidenceRelease.reviewBy,
  };
}

export function getEvidenceStatus(
  claim: MajorEvidenceClaim,
  today = new Date().toISOString().slice(0, 10),
): MajorEvidenceStatus {
  if (claim.status === "verified" && claim.reviewBy && claim.reviewBy < today) {
    return "stale";
  }

  return claim.status;
}

export function canRenderEvidenceValue(claim: MajorEvidenceClaim, today?: string): boolean {
  return getEvidenceStatus(claim, today) === "verified";
}

export function getEvidenceMatchLabel(match?: EvidenceMatch) {
  return match ? matchLabel(match) : "Scope in review";
}

export function buildMajorDiscoveryPresentation(
  major: ClemsonStemMajor,
): MajorDiscoveryPresentation {
  const evidence = majorNationalEvidence[major.id];
  if (!evidence) {
    throw new Error(`Missing national Major Discovery evidence for ${major.id}`);
  }
  const programSnapshot = majorProgramSnapshots[major.id];
  const programDescription = getMajorProgramDescription(major.id);
  if (!programSnapshot || !programDescription) {
    throw new Error(`Missing Clemson program snapshot for ${major.id}`);
  }

  const publication = getMajorGuidePublicationRecord(major.id);
  const programSource = sourceRecord(majorProgramSnapshotRelease.sourceId);
  const careerSource = sourceForKind(publication, "career");
  const askTrack = askTrackByMajorId[major.id] ?? "General STEM";
  const outcome = nationalMajorOutcomes[evidence.nationalCategory];

  const positions: RelatedPosition[] = evidence.positions.map((item, index) => ({
    id: `major-${major.id}-position-${index + 1}`,
    fieldKey: "related-position",
    subject: item.title,
    title: item.title,
    taskSummary: item.taskSummary,
    preparation: item.preparation,
    href: myNextMoveUrl(item.socCode),
    evidenceType: "direct",
    evidenceMatch: "mapped-occupation",
    evidenceQuality: "primary",
    program: major.name,
    credential: major.degreeType,
    cipCode: evidence.cip6,
    socCode: item.socCode,
    geography: "United States",
    population: "U.S. occupations mapped to instructional programs.",
    period: occupationEvidenceRelease.release,
    displayValue: item.title,
    status: "verified",
    sourceIds: [ONET_SOURCE_ID],
    sourceLocator: `CIP ${evidence.cip6} to SOC ${item.socCode}`,
    scope: "Related occupation to explore; not an observed Clemson graduate destination.",
    limitations:
      evidence.cipStatus === "candidate"
        ? "Clemson's reported six-digit CIP remains in editorial confirmation."
        : "A major can lead to many occupations, and each occupation accepts multiple educational paths.",
    owner: CONTENT_OWNER,
    reviewedBy: EVIDENCE_REVIEWER,
    verifiedAt: occupationEvidenceRelease.verifiedAt,
    reviewBy: occupationEvidenceRelease.reviewBy,
  }));

  const pay = nationalMetric({
    major,
    id: `major-${major.id}-national-pay`,
    label: "National early-career pay",
    metricKind: "major-earnings",
    value: currencyFormatter.format(outcome.earlyCareerMedianWage),
    category: outcome.category,
    match: evidence.nationalMatch,
    population: "Full-time U.S. workers ages 22-27 with a bachelor's degree only; current students excluded.",
  });

  const nationalOutcomes = {
    unemployment: nationalMetric({
      major,
      id: `major-${major.id}-unemployment`,
      label: "Unemployment",
      metricKind: "unemployment",
      value: `${percentFormatter.format(outcome.unemploymentRate)}%`,
      category: outcome.category,
      match: evidence.nationalMatch,
      population: "U.S. recent graduates ages 22-27 with a bachelor's degree or higher; current students excluded.",
    }),
    underemployment: nationalMetric({
      major,
      id: `major-${major.id}-underemployment`,
      label: "Underemployment",
      metricKind: "underemployment",
      value: `${percentFormatter.format(outcome.underemploymentRate)}%`,
      category: outcome.category,
      match: evidence.nationalMatch,
      population: "Employed U.S. recent graduates ages 22-27 with a bachelor's degree or higher; current students excluded.",
    }),
    graduateDegreeShare: nationalMetric({
      major,
      id: `major-${major.id}-graduate-degree-share`,
      label: "With a graduate degree",
      metricKind: "graduate-degree-share",
      value: `${percentFormatter.format(outcome.graduateDegreeShare)}%`,
      category: outcome.category,
      match: evidence.nationalMatch,
      population: "U.S. working-age adults ages 25-65 with a bachelor's degree or higher; current students excluded.",
    }),
  };

  const degreeSatisfaction = evidence.degreeSatisfaction;
  const satisfactionSignal: SatisfactionSignal | undefined = degreeSatisfaction
    ? {
        id: `major-${major.id}-degree-satisfaction`,
        fieldKey: "degree-satisfaction",
        subject: `${major.name} degree experience`,
        score: degreeSatisfaction.score,
        scale: degreeSatisfaction.scale,
        respondentCount: degreeSatisfaction.respondentCount,
        sourceUrl: degreeSatisfaction.sourceUrl,
        evidenceType: "direct",
        evidenceMatch: "exact",
        evidenceQuality: "secondary-limited",
        metricKind: "degree-satisfaction",
        program: major.name,
        population: degreeSatisfaction.population,
        displayValue: `${degreeSatisfaction.score}/${degreeSatisfaction.scale}`,
        status: degreeSatisfaction.respondentCount >= 25 ? "verified" : "small-sample",
        sourceIds: [SATISFACTION_SOURCE_ID],
        sourceLocator: "Degree satisfaction result and respondent disclosure",
        scope: "Limited self-selected degree-experience survey.",
        limitations: degreeSatisfaction.limitations,
        owner: CONTENT_OWNER,
        reviewedBy: EVIDENCE_REVIEWER,
        verifiedAt: "2026-08-10",
        reviewBy: "2027-02-10",
      }
    : undefined;

  const appealClaims = (appealCopyByMajorId[major.id] ?? []).map((displayValue, index) =>
    claimFromSource({
      id: `major-${major.id}-appeal-${index + 1}`,
      fieldKey: "appeal",
      displayValue,
      source: index === 0 ? programSource : careerSource ?? sourceRecord(ONET_SOURCE_ID),
      scope: index === 0 ? "Clemson program structure." : "Reviewed related-occupation mapping.",
    }),
  );

  const verificationPrompts: MajorEvidenceClaim[] = [
    {
      id: `major-${major.id}-verify-catalog`,
      fieldKey: "verification-prompt",
      displayValue: "Which catalog year governs your degree requirements?",
      subject: major.name,
      evidenceType: "direct",
      status: "not-applicable",
      sourceIds: [],
      scope: "Student reflection prompt, not a factual outcome claim.",
      owner: CONTENT_OWNER,
    },
    {
      id: `major-${major.id}-verify-training`,
      fieldKey: "verification-prompt",
      displayValue: "Does your intended position commonly require graduate education, experience, or licensure?",
      subject: major.name,
      evidenceType: "direct",
      status: "not-applicable",
      sourceIds: [],
      scope: "Student reflection prompt, not a factual outcome claim.",
      owner: CONTENT_OWNER,
    },
    {
      id: `major-${major.id}-verify-match`,
      fieldKey: "verification-prompt",
      displayValue: `The national benchmark uses ${outcome.category}. Is that comparison close enough?`,
      subject: major.name,
      evidenceType: "direct",
      status: "not-applicable",
      sourceIds: [NYFED_SOURCE_ID],
      scope: "Student interpretation prompt for the national evidence match.",
      owner: CONTENT_OWNER,
    },
  ];

  const sourceIds = [
    majorProgramSnapshotRelease.sourceId,
    NYFED_SOURCE_ID,
    ONET_SOURCE_ID,
    ...(satisfactionSignal ? [SATISFACTION_SOURCE_ID] : []),
  ];
  const sources = sourceIds
    .map((sourceId) => sourceRecord(sourceId))
    .filter((source): source is VerifiedContentSource => Boolean(source));

  const askHref = `/ask?school=clemson&major=${encodeURIComponent(programSnapshot.officialName)}&track=${encodeURIComponent(askTrack)}`;

  return {
    majorId: major.id,
    category: getStemCategory(major),
    program: {
      officialName: programSnapshot.officialName,
      degreeVariant: major.degreeType,
      college: major.college,
      department: departmentByMajorId[major.id] ?? "Academic unit in review",
      catalogLabel: "Current Clemson catalog; verify your entry year",
      cip6: evidence.cip6,
      cip4: evidence.cip4,
      cipStatus: evidence.cipStatus,
      askTrack,
      programPageUrl: programSnapshot.programPageUrl,
      curriculumLinks: programSnapshot.curriculumLinks,
      sourceSlug: programSnapshot.clemsonSlug,
    },
    description: {
      id: `major-${major.id}-description`,
      fieldKey: "program-description",
      subject: `${programSnapshot.officialName} at Clemson University`,
      evidenceType: "derived",
      derivationInputs: [...majorProgramSnapshotRelease.sourceFields],
      displayValue: programDescription,
      status: "verified",
      sourceIds: [majorProgramSnapshotRelease.sourceId],
      sourceLocator: `${programSnapshot.clemsonSlug}: programIntro and programWYS`,
      scope: "Future of STEM plain-language paraphrase of Clemson program information.",
      limitations: "This orientation does not replace the official catalog or curriculum.",
      owner: CONTENT_OWNER,
      reviewedBy: EVIDENCE_REVIEWER,
      verifiedAt: majorProgramSnapshotRelease.verifiedAt,
      reviewBy: majorProgramSnapshotRelease.reviewBy,
    },
    positions,
    pay,
    nationalOutcomes,
    satisfaction: {
      degreeExperience: satisfactionSignal,
      roleLinks: positions.slice(0, 2).map(({ title, href, socCode }) => ({ title, href, socCode })),
      missingMessage: "No reliable public degree-experience rating was found.",
    },
    appealClaims,
    verificationPrompts,
    sources,
    publication,
    askHref,
  };
}

export const majorDiscoveryPresentations = clemsonStemMajors.map(
  buildMajorDiscoveryPresentation,
);
