import { guideFor } from "@/content/major-guide";
import { notesFor } from "@/content/major-notes";
import { schoolMajorDirectory, schoolMajorDirectoryBySchool } from "@/content/school-major-directory";
import type { MajorDirectoryCategory, SchoolId } from "@/content/school-major-directory-types";

/** One card in a school's list, with everything comparing needs so it can happen without another page. */
export interface MajorListing {
  id: string;
  name: string;
  category: MajorDirectoryCategory;
  line: string;
  degree: string;
  college: string;
  /** Lower-case words search looks through: ones people use for this major, then its topics, jobs and field. */
  also: string;
  words: string;
  jobs: { title: string; list: readonly { title: string; needs?: string }[] };
  numbers?: { early: string; mid: string; unemployed: string; graduateDegree: string; group?: string };
}

const plain = (words: readonly string[]) => [...new Set(words.join(" ").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" "))].join(" ");

export function listingsFor(school: SchoolId): MajorListing[] {
  return schoolMajorDirectoryBySchool[school].map((major) => {
    const guide = guideFor(major);
    const notes = notesFor(major.id);
    const jobs = guide.jobs.list.map((job) => job.title);
    const { early, mid, unemployed, graduateDegree, group } = guide.numbers ?? {};
    return {
      id: major.id,
      name: major.name,
      category: major.category,
      line: guide.line,
      degree: major.degree,
      college: major.college,
      also: plain([notes.also, ...major.aliases]),
      words: plain([major.category, guide.line, ...notes.study, ...jobs]),
      jobs: { title: guide.jobs.title, list: guide.jobs.list.map(({ title, needs }) => ({ title, needs })) },
      numbers: early ? { early, mid: mid!, unemployed: unemployed!, graduateDegree: graduateDegree!, group } : undefined,
    };
  });
}

/** Every major's name once, for the "Which major is it about?" list on Ask a student. */
export const majorNames: readonly string[] = [...new Set(schoolMajorDirectory.map((major) => major.name))].sort((a, b) => a.localeCompare(b));

export const majorCount = schoolMajorDirectory.length;
