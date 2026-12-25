import { schoolDirectoryDefinitions, schoolMajorDirectory, getMajorDirectoryHref } from "@/content/school-major-directory";
import { jobs } from "@/content/major-jobs";
import { notesFor } from "@/content/major-notes";
import type { MajorDirectoryCategory, SchoolId } from "@/content/school-major-directory-types";

export interface MajorListing {
  name: string;
  category: MajorDirectoryCategory;
  schools: { id: SchoolId; label: string; href: string }[];
  /** Lower-case words search looks through: ones people use for this major, then its topics, jobs and field. */
  also: string;
  words: string;
}

const key = (name: string) => name.toLowerCase().replaceAll("&", "and").replace(/[^a-z]+/g, " ").trim();

const plain = (words: readonly string[]) => [...new Set(words.join(" ").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" "))].join(" ");

function build(): MajorListing[] {
  const byName = new Map<string, MajorListing>();
  for (const major of schoolMajorDirectory) {
    const id = key(major.officialName);
    const listing = byName.get(id) ?? { name: major.officialName, category: major.category, schools: [], also: "", words: "" };
    listing.schools.push({ id: major.schoolId, label: schoolDirectoryDefinitions[major.schoolId].shortName, href: getMajorDirectoryHref(major) });
    const notes = notesFor(major.id);
    listing.also = plain([listing.also, notes.also, ...major.aliases]);
    listing.words = plain([listing.words, major.category, ...notes.study, ...notes.jobs.map((job) => jobs[job].title)]);
    byName.set(id, listing);
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export const allMajors: readonly MajorListing[] = build();

export interface PickedMajor { name: string; href: string; category: MajorDirectoryCategory }

/** A few names for a page, in the order given, with where each one goes. */
export function pickMajors(names: readonly string[], school?: SchoolId): PickedMajor[] {
  return names.map((name) => {
    const listing = allMajors.find((major) => major.name === name);
    const match = listing?.schools.find((entry) => entry.id === school) ?? listing?.schools[0];
    if (!listing || !match) throw new Error(`No major called ${name}`);
    return { name, href: match.href, category: listing.category };
  });
}
