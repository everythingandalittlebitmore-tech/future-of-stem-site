import { generatedSchoolMajorRecords } from "@/content/major-discovery-inventory.generated";
import {
  clemsonMajorRequirements,
  type ClemsonMajorRequirements,
} from "@/content/clemson-major-requirements";
import { nationalMajorEvidenceProfiles } from "@/content/national-major-evidence-profiles";
import {
  getMajorProgramDescription,
  majorProgramSnapshots,
} from "@/content/major-program-snapshots";
import type {
  AskTrack,
  MajorDirectoryCategory,
  NationalMajorEvidenceProfile,
  SchoolDirectoryDefinition,
  SchoolId,
  SchoolMajorRecord,
} from "@/content/school-major-directory-types";

export const majorDirectoryCategories: readonly MajorDirectoryCategory[] = [
  "Science",
  "Technology",
  "Engineering",
  "Math & Data",
  "Health",
  "Environment",
] as const;

export const schoolDirectoryDefinitions: Record<SchoolId, SchoolDirectoryDefinition> = {
  clemson: {
    id: "clemson",
    name: "Clemson University",
    shortName: "Clemson",
    inventoryUrl: "https://www.clemson.edu/degrees/",
    sourceId: "clemson-major-inventory-2026-27",
  },
  "penn-state": {
    id: "penn-state",
    name: "The Pennsylvania State University",
    shortName: "Penn State",
    inventoryUrl: "https://bulletins.psu.edu/programs/",
    sourceId: "penn-state-bulletin-programs-2026-27",
  },
  "umass-lowell": {
    id: "umass-lowell",
    name: "University of Massachusetts Lowell",
    shortName: "UMass Lowell",
    inventoryUrl: "https://www.uml.edu/catalog/undergraduate/majors.aspx",
    sourceId: "umass-lowell-undergraduate-majors-fall-2026",
  },
};

const askTrackFor = (record: SchoolMajorRecord): AskTrack => {
  if (record.profileId === "nursing") return "Nursing";
  if (record.category === "Health") return "Health sciences";
  if (["agriculture", "agribusiness", "animal-science", "food-science", "nutrition", "packaging-science", "plant-science"].includes(record.profileId)) {
    return "Agriculture and food systems";
  }
  if (record.category === "Engineering") return "Engineering";
  if (record.profileId === "computer-science" || record.profileId === "software-engineering" || record.profileId === "information-systems" || record.profileId === "cybersecurity") return "Computer Science";
  if (record.profileId === "data-science") return "Data science";
  if (record.category === "Math & Data") return "Math";
  if (record.profileId === "chemistry" || record.profileId === "biochemistry") return "Chemistry";
  if (["biology", "genetics", "microbiology", "neuroscience"].includes(record.profileId)) return "Biology";
  if (record.profileId === "physics" || record.profileId === "astronomy") return "Physics";
  if (record.category === "Environment") return "Environmental science";
  return "General STEM";
};

const generatedDescription = (
  record: SchoolMajorRecord,
  profile: NationalMajorEvidenceProfile,
): string => {
  const school = schoolDirectoryDefinitions[record.schoolId].shortName;
  return `At ${school}, ${record.officialName} students examine ${profile.studyFocus}. They learn through ${profile.learningPattern}. The program connects foundational ideas with methods used to investigate, design, measure, or improve work in this field. Linked requirements explain each credential, option, campus, and delivery path.`;
};

const preserveApprovedClemsonDetails = (record: SchoolMajorRecord): SchoolMajorRecord => {
  if (record.schoolId !== "clemson") return record;
  const requirements: ClemsonMajorRequirements | undefined = clemsonMajorRequirements[
    record.id as keyof typeof clemsonMajorRequirements
  ];
  if (!requirements) throw new Error(`Missing Clemson major requirements for ${record.id}`);
  const snapshot = majorProgramSnapshots[record.id];

  return {
    ...record,
    officialName: requirements.officialName ?? snapshot?.officialName ?? record.officialName,
    credential: requirements.credential ?? record.credential,
    overviewUrl: snapshot?.programPageUrl ?? record.overviewUrl,
    variants: requirements.variants.map((variant, index) => ({
      id: `${record.id}-${index + 1}`,
      label: variant.label,
      credential: requirements.credential ?? record.credential,
      options: [],
      requirementsUrl: variant.href,
      campuses: ["Clemson, South Carolina"],
      delivery: ["In person"],
      admissionStatus: "active",
    })),
  };
};

export interface MajorDirectoryItem extends SchoolMajorRecord {
  school: SchoolDirectoryDefinition;
  evidenceProfile: NationalMajorEvidenceProfile;
  description: string;
  summary: string;
  askTrack: AskTrack;
  locations: readonly string[];
}

export const schoolMajorDirectory: readonly MajorDirectoryItem[] = generatedSchoolMajorRecords.map((rawRecord) => {
  const record = preserveApprovedClemsonDetails(rawRecord);
  const profile = (nationalMajorEvidenceProfiles as Record<string, NationalMajorEvidenceProfile>)[record.profileId];
  if (!profile) throw new Error(`Missing national evidence profile for ${record.key}: ${record.profileId}`);

  const approvedClemsonDescription = record.schoolId === "clemson"
    ? getMajorProgramDescription(record.id)
    : undefined;
  const description = approvedClemsonDescription ?? generatedDescription(record, profile);
  const locations = [...new Set(record.variants.flatMap((variant) => variant.campuses))].sort();

  return {
    ...record,
    school: schoolDirectoryDefinitions[record.schoolId],
    evidenceProfile: profile,
    description,
    summary: `${record.officialName} combines ${profile.studyFocus} through ${profile.learningPattern}.`,
    askTrack: askTrackFor(record),
    locations,
  };
});

export const schoolMajorDirectoryBySchool = Object.fromEntries(
  (Object.keys(schoolDirectoryDefinitions) as SchoolId[]).map((schoolId) => [
    schoolId,
    schoolMajorDirectory.filter((record) => record.schoolId === schoolId),
  ]),
) as unknown as Record<SchoolId, readonly MajorDirectoryItem[]>;

export function resolveSchoolId(value: string | null | undefined): SchoolId {
  return value && value in schoolDirectoryDefinitions ? value as SchoolId : "clemson";
}

export function getSchoolMajorRecord(schoolId: SchoolId, majorId: string | null | undefined) {
  if (!majorId) return undefined;
  return schoolMajorDirectory.find((record) => record.schoolId === schoolId && record.id === majorId);
}

export function getMajorDirectoryHref(record: Pick<SchoolMajorRecord, "schoolId" | "id">) {
  return `/stem-majors?school=${encodeURIComponent(record.schoolId)}&major=${encodeURIComponent(record.id)}`;
}

export function getSchoolDirectoryHref(schoolId: SchoolId) {
  return `/stem-majors?school=${encodeURIComponent(schoolId)}`;
}
