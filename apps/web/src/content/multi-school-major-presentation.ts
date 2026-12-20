import {
  canRenderEvidenceValue,
  getEvidenceMatchLabel,
  getEvidenceStatus,
  type MajorEvidenceClaim,
  type MajorEvidenceMetric,
  type MajorEvidenceStatus,
  type RelatedPosition,
  type SatisfactionSignal,
} from "@/content/major-discovery-presentation";
import {
  myNextMoveUrl,
  nationalEvidenceRelease,
  occupationEvidenceRelease,
} from "@/content/major-discovery-evidence-data";
import { expandedNationalMajorOutcomes } from "@/content/national-major-outcomes-expanded";
import {
  getMajorDirectoryHref,
  schoolDirectoryDefinitions,
  schoolMajorDirectory,
  type MajorDirectoryItem,
} from "@/content/school-major-directory";
import type { DegreeVariant } from "@/content/school-major-directory-types";
import {
  getClemsonMajorCareerPath,
  type ClemsonCareerFieldMatch,
} from "@/content/clemson-major-career-paths";
import {
  verifiedContentSources,
  type VerifiedContentSource,
} from "@/content/source-registry";
import {
  getClemsonMajorDecisionLens,
  type ClemsonMajorDecisionLens,
} from "@/content/clemson-major-decision-lenses";

export {
  canRenderEvidenceValue,
  getEvidenceMatchLabel,
  getEvidenceStatus,
};
export type {
  MajorEvidenceClaim,
  MajorEvidenceMetric,
  MajorEvidenceStatus,
  RelatedPosition,
  SatisfactionSignal,
};

export interface MajorDiscoveryPresentation {
  key: string;
  majorId: string;
  schoolId: MajorDirectoryItem["schoolId"];
  category: MajorDirectoryItem["category"];
  area: string;
  program: {
    schoolName: string;
    schoolShortName: string;
    officialName: string;
    degreeVariant: string;
    college: string;
    department: string;
    requirementsLabel: string;
    cip6: string;
    cip4: string;
    cipTitle: string;
    cipStatus: "reviewed";
    askTrack: string;
    programPageUrl: string;
    variants: readonly DegreeVariant[];
    locations: readonly string[];
  };
  description: MajorEvidenceClaim;
  positions: RelatedPosition[];
  pay: MajorEvidenceMetric;
  midCareerPay: MajorEvidenceMetric;
  nationalOutcomes: {
    unemployment: MajorEvidenceMetric;
    underemployment: MajorEvidenceMetric;
    graduateDegreeShare: MajorEvidenceMetric;
  };
  satisfaction: {
    degreeExperience?: SatisfactionSignal;
    roleLinks: Pick<RelatedPosition, "title" | "href" | "socCode">[];
    missingMessage: string;
  };
  careerPreparation: {
    bachelorsTypicalCount: number;
    additionalRequirements: Array<Pick<RelatedPosition, "title" | "preparation" | "href">>;
    summary?: string;
  };
  careerSource?: {
    censusFieldCodes: readonly string[];
    censusFieldLabel: string;
    fieldMatch: ClemsonCareerFieldMatch;
    unweightedSample: number;
  };
  relatedMajors: Array<{
    id: string;
    title: string;
    credential: string;
    href: string;
  }>;
  onetMajorMapUrl?: string;
  studentLens?: ClemsonMajorDecisionLens;
  appealClaims: MajorEvidenceClaim[];
  verificationPrompts: MajorEvidenceClaim[];
  sources: VerifiedContentSource[];
  askHref: string;
}

const CONTENT_OWNER = "Future of STEM content team";
const REVIEWER = "Future of STEM evidence council";
const OBSERVED_CAREER_SOURCE_ID = "acs-pums-2018-2024-career-paths";
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function sourceRecord(sourceId: string) {
  return verifiedContentSources.find((source) => source.id === sourceId);
}

function schoolSource(record: MajorDirectoryItem): VerifiedContentSource {
  const school = schoolDirectoryDefinitions[record.schoolId];
  return sourceRecord(school.sourceId) ?? {
    id: school.sourceId,
    publisher: school.name,
    title: `${school.shortName} undergraduate program inventory and degree requirements`,
    url: school.inventoryUrl,
    claimIds: [`${record.schoolId}-program-inventory`, `${record.schoolId}-program-description`],
    routes: ["/stem-majors"],
    school: record.schoolId,
    verifiedAt: record.checkedAt,
    reviewBy: record.reviewBy,
    owner: CONTENT_OWNER,
    status: "verified",
    observationPeriod: record.requirementsLabel,
    population: `Qualifying undergraduate STEM, health, and environmental majors at ${school.name}.`,
    scope: "Official program identity, variants, campuses, overview, and degree requirements",
  };
}

function metric(
  record: MajorDirectoryItem,
  key: "major-earnings" | "unemployment" | "underemployment" | "graduate-degree-share",
  label: string,
  value: string,
): MajorEvidenceMetric {
  const profile = record.evidenceProfile;
  return {
    id: `${record.key}-${key}`,
    label,
    value,
    context: `${profile.nationalCategory} · U.S. · 2024`,
    fieldKey: key,
    subject: `${profile.nationalCategory} national outcome`,
    evidenceType: "direct",
    evidenceMatch: profile.nationalMatch,
    evidenceQuality: "primary",
    metricKind: key,
    institution: record.school.name,
    program: record.officialName,
    credential: record.credential,
    cipCode: profile.cip6,
    sourceCategory: profile.nationalCategory,
    geography: "United States",
    population: key === "graduate-degree-share"
      ? "U.S. working-age adults ages 25–65 with a bachelor's degree or higher."
      : "U.S. recent graduates ages 22–27; current students excluded.",
    cohort: nationalEvidenceRelease.observationYear,
    period: `2024 ACS data; released ${nationalEvidenceRelease.releaseDate}`,
    displayValue: value,
    status: "verified",
    sourceIds: [nationalEvidenceRelease.sourceId],
    sourceLocator: `Outcomes by Major CSV, ${profile.nationalCategory} row`,
    scope: `${profile.nationalMatch === "exact" ? "Exact" : profile.nationalMatch === "closest-category" ? "Closest national category" : "Broad field proxy"}: ${profile.nationalCategory}.`,
    limitations: `National group evidence is not a prediction or a ${record.school.shortName} outcome.`,
    owner: CONTENT_OWNER,
    reviewedBy: REVIEWER,
    verifiedAt: nationalEvidenceRelease.verifiedAt,
    reviewBy: nationalEvidenceRelease.reviewBy,
  };
}

function midCareerPayMetric(record: MajorDirectoryItem, value: string): MajorEvidenceMetric {
  const metricRecord = metric(record, "major-earnings", "National mid-career pay", value);
  return {
    ...metricRecord,
    id: `${record.key}-mid-career-earnings`,
    context: `${record.evidenceProfile.nationalCategory} · U.S. ages 35–45 · 2024`,
    population: "U.S. mid-career graduates ages 35–45 with a bachelor's degree or higher.",
    sourceLocator: `Outcomes by Major CSV, ${record.evidenceProfile.nationalCategory} mid-career wage`,
  };
}

export function buildMajorDiscoveryPresentation(record: MajorDirectoryItem): MajorDiscoveryPresentation {
  const profile = record.evidenceProfile;
  const outcome = expandedNationalMajorOutcomes[profile.nationalCategory];
  if (!outcome) throw new Error(`Missing New York Fed category ${profile.nationalCategory} for ${record.key}`);

  const careerPath = record.schoolId === "clemson" ? getClemsonMajorCareerPath(record.id) : undefined;
  if (record.schoolId === "clemson" && !careerPath) {
    throw new Error(`Missing Clemson career path for ${record.id}`);
  }

  const positions: RelatedPosition[] = careerPath
    ? careerPath.positions.map((position, index) => ({
        id: `${record.key}-position-${index + 1}`,
        fieldKey: "observed-position",
        subject: position.title,
        title: position.title,
        taskSummary: position.taskSummary,
        preparation: position.preparation,
        href: position.profileUrl ?? myNextMoveUrl(position.socCode),
        evidenceType: "direct",
        evidenceMatch: careerPath.fieldMatch === "direct-field" ? "exact" : "closest-category",
        evidenceQuality: "primary",
        program: record.officialName,
        credential: record.credential,
        cipCode: profile.cip6,
        socCode: position.socCode,
        geography: "United States",
        population: "Employed U.S. civilians ages 22–35 with a bachelor's degree or higher who were not enrolled in school.",
        period: "Pooled 2018, 2019, and 2021–2024 ACS one-year PUMS files.",
        displayValue: position.title,
        status: "verified",
        sourceIds: [OBSERVED_CAREER_SOURCE_ID, occupationEvidenceRelease.sourceId],
        sourceLocator: `FOD1P ${careerPath.censusFieldCodes.join(" + ")} to Census SOCP ${position.censusSocCode}; displayed rank ${index + 1}; unweighted occupation sample ${position.unweightedSample}`,
        scope: `Observed national early-career position for the ${careerPath.censusFieldLabel} field match.`,
        limitations: `National field evidence is not a Clemson graduate destination or a prediction for one student. Field sample n=${careerPath.unweightedSample}.`,
        owner: CONTENT_OWNER,
        reviewedBy: REVIEWER,
        verifiedAt: "2026-08-25",
        reviewBy: "2027-02-25",
      }))
    : profile.positions.map((position, index) => ({
        id: `${record.key}-position-${index + 1}`,
        fieldKey: "related-position",
        subject: position.title,
        title: position.title,
        taskSummary: position.taskSummary,
        preparation: position.preparation,
        href: myNextMoveUrl(position.socCode),
        evidenceType: "direct",
        evidenceMatch: "mapped-occupation",
        evidenceQuality: "primary",
        program: record.officialName,
        credential: record.credential,
        cipCode: profile.cip6,
        socCode: position.socCode,
        geography: "United States",
        population: "U.S. occupations mapped to instructional programs.",
        period: occupationEvidenceRelease.release,
        displayValue: position.title,
        status: "verified",
        sourceIds: [occupationEvidenceRelease.sourceId],
        sourceLocator: `Reviewed CIP ${profile.cip6} to SOC ${position.socCode} relationship`,
        scope: `Related position to explore; not an observed ${record.school.shortName} graduate destination.`,
        limitations: "A major can lead to many occupations, and each occupation accepts multiple educational paths.",
        owner: CONTENT_OWNER,
        reviewedBy: REVIEWER,
        verifiedAt: occupationEvidenceRelease.verifiedAt,
        reviewBy: occupationEvidenceRelease.reviewBy,
      }));

  const studentLens = record.schoolId === "clemson"
    ? getClemsonMajorDecisionLens(record.id)
    : undefined;
  if (record.schoolId === "clemson" && !studentLens) {
    throw new Error(`Missing Clemson student decision lens for ${record.id}`);
  }
  const additionalRequirements = positions
    .filter((position) => position.preparation !== "Bachelor's typical")
    .map(({ title, preparation, href }) => ({ title, preparation, href }));

  const relatedMajors = careerPath?.relatedMajorIds.map((majorId) => {
    const related = schoolMajorDirectory.find((item) => item.schoolId === "clemson" && item.id === majorId);
    if (!related) throw new Error(`Missing related Clemson major ${majorId} for ${record.id}`);
    return {
      id: related.id,
      title: related.officialName,
      credential: related.credential,
      href: getMajorDirectoryHref(related),
    };
  }) ?? [];

  const source = schoolSource(record);
  const appealClaims = profile.appealPoints.map((displayValue, index): MajorEvidenceClaim => ({
    id: `${record.key}-appeal-${index + 1}`,
    fieldKey: "appeal",
    subject: record.officialName,
    evidenceType: index === 2 ? "derived" : "direct",
    derivationInputs: index === 2 ? [`CIP ${profile.cip6}`, "O*NET CIP-to-SOC crosswalk"] : undefined,
    displayValue,
    status: "verified",
    sourceIds: index === 2 ? [occupationEvidenceRelease.sourceId] : [source.id],
    sourceLocator: index === 2 ? `CIP ${profile.cip6} mappings` : record.overviewUrl,
    scope: index === 2 ? "Reviewed occupation mapping." : "Official program description and requirements.",
    owner: CONTENT_OWNER,
    reviewedBy: record.reviewer,
    verifiedAt: record.checkedAt,
    reviewBy: record.reviewBy,
  }));

  const verificationPrompts: MajorEvidenceClaim[] = [
    `Which credential, option, campus, or delivery path matches your intended study plan?`,
    `Does your intended position commonly require graduate education, experience, or licensure?`,
    `The national benchmark uses ${profile.nationalCategory}. Is that comparison close enough?`,
  ].map((displayValue, index) => ({
    id: `${record.key}-verify-${index + 1}`,
    fieldKey: "verification-prompt",
    subject: record.officialName,
    evidenceType: "direct",
    displayValue,
    status: "not-applicable",
    sourceIds: index === 0 ? [source.id] : index === 1 ? [occupationEvidenceRelease.sourceId] : [nationalEvidenceRelease.sourceId],
    sourceLocator: index === 0 ? record.overviewUrl : undefined,
    scope: "Student decision prompt, not a predicted outcome.",
    owner: CONTENT_OWNER,
  }));

  const evidenceSources = [
    source,
    sourceRecord(nationalEvidenceRelease.sourceId),
    careerPath ? sourceRecord(OBSERVED_CAREER_SOURCE_ID) : undefined,
    sourceRecord(occupationEvidenceRelease.sourceId),
    sourceRecord("nces-cip-2020"),
  ].filter((item): item is VerifiedContentSource => Boolean(item));

  return {
    key: record.key,
    majorId: record.id,
    schoolId: record.schoolId,
    category: record.category,
    area: record.area,
    program: {
      schoolName: record.school.name,
      schoolShortName: record.school.shortName,
      officialName: record.officialName,
      degreeVariant: record.credential,
      college: record.college,
      department: record.academicUnit,
      requirementsLabel: record.requirementsLabel,
      cip6: profile.cip6,
      cip4: profile.cip6.slice(0, 5),
      cipTitle: profile.cipTitle,
      cipStatus: "reviewed",
      askTrack: record.askTrack,
      programPageUrl: record.overviewUrl,
      variants: record.variants,
      locations: record.locations,
    },
    description: {
      id: `${record.key}-description`,
      fieldKey: "program-description",
      subject: `${record.officialName} at ${record.school.name}`,
      evidenceType: "derived",
      derivationInputs: [record.overviewUrl, ...record.variants.map((variant) => variant.requirementsUrl)],
      displayValue: record.description,
      status: "verified",
      sourceIds: [source.id],
      sourceLocator: record.overviewUrl,
      scope: `Future of STEM plain-language paraphrase of ${record.school.shortName} program information.`,
      limitations: "This orientation does not replace the official degree requirements.",
      owner: CONTENT_OWNER,
      reviewedBy: record.reviewer,
      verifiedAt: record.checkedAt,
      reviewBy: record.reviewBy,
    },
    positions,
    pay: metric(record, "major-earnings", "National early-career pay", money.format(outcome.earlyCareerMedianWage)),
    midCareerPay: midCareerPayMetric(record, money.format(outcome.midCareerMedianWage)),
    nationalOutcomes: {
      unemployment: metric(record, "unemployment", "Unemployment", `${percent.format(outcome.unemploymentRate)}%`),
      underemployment: metric(record, "underemployment", "Underemployment", `${percent.format(outcome.underemploymentRate)}%`),
      graduateDegreeShare: metric(record, "graduate-degree-share", "With a graduate degree", `${percent.format(outcome.graduateDegreeShare)}%`),
    },
    satisfaction: {
      roleLinks: positions.slice(0, 2).map(({ title, href, socCode }) => ({ title, href, socCode })),
      missingMessage: "No reliable public degree-experience rating was found.",
    },
    careerPreparation: {
      bachelorsTypicalCount: positions.length - additionalRequirements.length,
      additionalRequirements,
      summary: careerPath?.careerPreparationSummary,
    },
    careerSource: careerPath ? {
      censusFieldCodes: careerPath.censusFieldCodes,
      censusFieldLabel: careerPath.censusFieldLabel,
      fieldMatch: careerPath.fieldMatch,
      unweightedSample: careerPath.unweightedSample,
    } : undefined,
    relatedMajors,
    onetMajorMapUrl: record.schoolId === "clemson" && record.id !== "health-science"
      ? `https://www.onetonline.org/crosswalk/CIP?s=${profile.cip6.replace(".", "")}&g=Go`
      : undefined,
    studentLens,
    appealClaims,
    verificationPrompts,
    sources: evidenceSources,
    askHref: `/ask?school=${encodeURIComponent(record.schoolId)}&major=${encodeURIComponent(record.officialName)}&track=${encodeURIComponent(record.askTrack)}&source=major-discovery`,
  };
}
