import type { NationalGroup } from "@/content/national-major-groups";

export type SchoolId = "clemson" | "mcphs" | "umass-lowell" | "cu-boulder";
export type MajorDirectoryCategory =
  | "Science"
  | "Technology"
  | "Engineering"
  | "Math & Data"
  | "Health"
  | "Environment";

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

/** A Clemson or UMass Lowell major, as the inventory file holds it. */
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

/** An MCPHS or CU Boulder major. See new-school-majors.ts. */
export interface NewMajor {
  id: string;
  name: string;
  category: MajorDirectoryCategory;
  college: string;
  /** Each degree and its official page. */
  degrees: readonly (readonly [string, string])[];
  length?: string;
  group?: NationalGroup;
  near: readonly [string, string, string];
  study?: readonly string[];
}

/** One major at one school: everything the list and its guide show. */
export interface SchoolMajor {
  schoolId: SchoolId;
  id: string;
  name: string;
  category: MajorDirectoryCategory;
  /** "B.S.", "B.A. or B.S." */
  degree: string;
  college: string;
  where: string;
  /** Only where the school's page gives a length other than the usual four years. */
  length?: string;
  /** The school's own page about the major. */
  page: string;
  /** Degree requirements, where they're on a page of their own. */
  requirements: readonly { label: string; href: string }[];
  aliases: readonly string[];
  group?: NationalGroup;
  study: readonly string[];
  /** Ids of similar majors at the same school. */
  near: readonly string[];
  checkedAt: string;
}
