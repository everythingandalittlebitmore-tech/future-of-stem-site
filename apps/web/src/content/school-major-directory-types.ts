import type { EvidenceMatch } from "@/content/major-discovery-evidence-data";

export type SchoolId = "clemson" | "penn-state" | "umass-lowell";
export type MajorDirectoryCategory =
  | "Science"
  | "Technology"
  | "Engineering"
  | "Math & Data"
  | "Health"
  | "Environment";

export type AskTrack =
  | "Math"
  | "Computer Science"
  | "Engineering"
  | "Chemistry"
  | "Biology"
  | "Physics"
  | "Pre-health"
  | "Data science"
  | "Environmental science"
  | "Health sciences"
  | "Nursing"
  | "Agriculture and food systems"
  | "General STEM";

export interface DegreeVariant {
  id: string;
  label: string;
  credential: string;
  options: readonly string[];
  requirementsUrl: string;
  campuses: readonly string[];
  delivery: readonly ("In person" | "Online" | "Hybrid")[];
  admissionStatus: "active";
}

export interface SchoolMajorRecord {
  key: string;
  schoolId: SchoolId;
  id: string;
  officialName: string;
  aliases: readonly string[];
  category: MajorDirectoryCategory;
  area: string;
  credential: string;
  college: string;
  academicUnit: string;
  overviewUrl: string;
  requirementsLabel: string;
  profileId: string;
  variants: readonly DegreeVariant[];
  checkedAt: string;
  reviewBy: string;
  reviewer: string;
  publicationStatus: "verified";
}

export interface SchoolDirectoryDefinition {
  id: SchoolId;
  name: string;
  shortName: string;
  inventoryUrl: string;
  sourceId: string;
}

export interface PositionEvidenceProfile {
  title: string;
  socCode: string;
  taskSummary: string;
  preparation: string;
}

export interface NationalMajorEvidenceProfile {
  id: string;
  cip6: string;
  cipTitle: string;
  nationalCategory: string;
  nationalMatch: Exclude<EvidenceMatch, "mapped-occupation">;
  positions: readonly [PositionEvidenceProfile, PositionEvidenceProfile, PositionEvidenceProfile];
  studyFocus: string;
  learningPattern: string;
  appealPoints: readonly [string, string, string];
}
