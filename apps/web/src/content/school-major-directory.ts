import { clemsonMajorCareerPaths } from "@/content/clemson-major-career-paths";
import { clemsonMajorRequirements, type ClemsonMajorRequirements } from "@/content/clemson-major-requirements";
import { generatedSchoolMajorRecords } from "@/content/major-discovery-inventory.generated";
import { notesFor, programFor } from "@/content/major-notes";
import { majorProgramSnapshots } from "@/content/major-program-snapshots";
import { nationalGroupByMajor, nationalGroupFor } from "@/content/national-major-groups";
import { boulderMajors, mcphsMajors } from "@/content/new-school-majors";
import type { MajorDirectoryCategory, NewMajor, SchoolId, SchoolMajor, SchoolMajorRecord } from "@/content/school-major-directory-types";

export const majorDirectoryCategories: readonly MajorDirectoryCategory[] = ["Science", "Technology", "Engineering", "Math & Data", "Health", "Environment"];

/** The four schools, in the order they're shown. */
export const schoolIds: readonly SchoolId[] = ["clemson", "mcphs", "umass-lowell", "cu-boulder"];
export const schoolNames: Record<SchoolId, string> = { clemson: "Clemson", mcphs: "MCPHS", "umass-lowell": "UMass Lowell", "cu-boulder": "CU Boulder" };

/** "Bachelor of Science (B.S.)" and "B.A. / B.S." the way people say them. */
const degree = (credential: string) => (credential.match(/\(([^)]+)\)/)?.[1] ?? credential).replaceAll(" / ", " or ");

function fromInventory(record: SchoolMajorRecord): SchoolMajor {
  const clemson: ClemsonMajorRequirements | undefined = record.schoolId === "clemson" ? clemsonMajorRequirements[record.id as keyof typeof clemsonMajorRequirements] : undefined;
  const snapshot = clemson && majorProgramSnapshots[record.id];
  const name = clemson?.officialName ?? snapshot?.officialName ?? record.officialName;
  const page = snapshot?.programPageUrl ?? record.overviewUrl;
  const listed = clemson ? clemson.variants : record.variants.map((variant) => ({ label: variant.label, href: variant.requirementsUrl }));
  // "Civil Engineering: General Concentration, B.S." sits under that heading already, so the list shows "General Concentration".
  const requirements = listed.filter((item) => item.href !== page).map((item) => ({ ...item, label: item.label.startsWith(`${name}: `) ? item.label.slice(name.length + 2).replace(/, B\.\w+\.$/, "") : item.label }));
  const notes = notesFor(record.id);
  return {
    schoolId: record.schoolId,
    id: record.id,
    name,
    category: record.category,
    degree: degree(clemson?.credential ?? record.credential),
    college: record.college.replace(/^The /, ""),
    where: record.variants[0].campuses[0],
    page,
    requirements,
    aliases: record.aliases,
    group: nationalGroupByMajor[record.id] ?? nationalGroupFor[record.profileId],
    study: notes.study,
    near: clemson ? clemsonMajorCareerPaths[record.id as keyof typeof clemsonMajorCareerPaths].relatedMajorIds : generatedSchoolMajorRecords
      .filter((other) => other.schoolId === record.schoolId && notes.near?.includes(programFor(other.id)))
      .sort((a, b) => notes.near!.indexOf(programFor(a.id)) - notes.near!.indexOf(programFor(b.id)))
      .slice(0, 3).map((other) => other.id),
    checkedAt: record.checkedAt,
  };
}

const fromList = (schoolId: SchoolId, where: string) => (major: NewMajor): SchoolMajor => ({
  schoolId,
  id: major.id,
  name: major.name,
  category: major.category,
  degree: major.degrees.map(([name]) => name).join(" or "),
  college: major.college,
  where,
  length: major.length,
  page: major.degrees[0][1],
  requirements: major.degrees.length > 1 ? major.degrees.map(([label, href]) => ({ label, href })) : [],
  aliases: [],
  group: major.group,
  study: major.study ?? notesFor(major.id).study,
  near: major.near,
  checkedAt: "2026-12-25",
});

export const schoolMajorDirectory: readonly SchoolMajor[] = [
  ...generatedSchoolMajorRecords.map(fromInventory),
  ...mcphsMajors.map(fromList("mcphs", "Boston, Massachusetts")),
  ...boulderMajors.map(fromList("cu-boulder", "Boulder, Colorado")),
].sort((a, b) => a.name.localeCompare(b.name));

export const schoolMajorDirectoryBySchool = Object.fromEntries(
  schoolIds.map((schoolId) => [schoolId, schoolMajorDirectory.filter((major) => major.schoolId === schoolId)]),
) as unknown as Record<SchoolId, readonly SchoolMajor[]>;

export const getSchoolMajorRecord = (schoolId: SchoolId, majorId: string) => schoolMajorDirectory.find((major) => major.schoolId === schoolId && major.id === majorId);

export const getMajorDirectoryHref = (major: Pick<SchoolMajor, "schoolId" | "id">) => `/majors/${major.schoolId}/${major.id}`;

/** Clemson's list is at /majors, the address everything else links to. */
export const getSchoolDirectoryHref = (schoolId: SchoolId) => (schoolId === "clemson" ? "/majors" : `/majors/${schoolId}`);
