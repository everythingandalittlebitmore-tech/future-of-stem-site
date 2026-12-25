import { schoolDirectoryDefinitions, schoolMajorDirectory, getMajorDirectoryHref } from "@/content/school-major-directory";
import type { MajorDirectoryCategory, SchoolId } from "@/content/school-major-directory-types";

export interface MajorListing {
  name: string;
  category: MajorDirectoryCategory;
  schools: { id: SchoolId; label: string; href: string }[];
  /** Lower-case words search looks through: other names, the field, and jobs people do with it. */
  words: string;
}

/** Everyday words students search for, added to the majors they usually mean. */
const everyday: [RegExp, string][] = [
  [/^computer science|^software|^computer engineering|^cyber|^information/i, "coding programming code apps software developer programmer games video games ai artificial intelligence hacking tech it"],
  [/data science|statistic|mathemat/i, "numbers data analyst ai artificial intelligence math maths statistics actuary"],
  [/nursing|public health|health|exercise|medical|nutrition|pharma/i, "doctor nurse medicine medical hospital pre-med premed healthcare health physical therapy pharmacist"],
  [/biolog|biochem|genetic|microbiology|bioengineering|biomedical|neuro/i, "doctor medicine medical pre-med premed vet dentist lab dna research"],
  [/animal|veterinary/i, "vet veterinarian animals pre-vet farm"],
  [/chemi/i, "lab medicine drugs materials chem pharmacist"],
  [/physic|astronom/i, "space stars astronaut energy"],
  [/mechanical|automotive/i, "cars robots robotics engines machines aerospace planes rockets"],
  [/electrical|computer engineering|robot/i, "circuits robots robotics electronics chips hardware"],
  [/civil|construction|architect/i, "buildings bridges roads design house structures"],
  [/environment|forest|wildlife|sustain|conservation|geolog|earth|horticult|plant|agri|food/i, "climate nature outdoors animals plants farming sustainability ocean weather"],
  [/plastics|materials|packaging/i, "recycling design products polymers"],
];

const key = (name: string) => name.toLowerCase().replaceAll("&", "and").replace(/[^a-z]+/g, " ").trim();

function build(): MajorListing[] {
  const byName = new Map<string, MajorListing>();
  for (const major of schoolMajorDirectory) {
    const id = key(major.officialName);
    const listing = byName.get(id) ?? { name: major.officialName, category: major.category, schools: [], words: "" };
    listing.schools.push({ id: major.schoolId, label: schoolDirectoryDefinitions[major.schoolId].shortName, href: getMajorDirectoryHref(major) });
    listing.words += ` ${[major.officialName, ...major.aliases, major.category, major.area, ...major.evidenceProfile.positions.map((position) => position.title)].join(" ")}`;
    byName.set(id, listing);
  }
  return [...byName.values()]
    .map((listing) => ({
      ...listing,
      words: `${listing.words} ${everyday.filter(([test]) => test.test(listing.name)).map(([, words]) => words).join(" ")}`.toLowerCase().replace(/\s+/g, " ").trim(),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export const allMajors: readonly MajorListing[] = build();

/** A few names for a page, in the order given, with where each one goes. */
export function pickMajors(names: readonly string[], school?: SchoolId) {
  return names.map((name) => {
    const listing = allMajors.find((major) => major.name === name);
    const match = listing?.schools.find((entry) => entry.id === school) ?? listing?.schools[0];
    if (!match) throw new Error(`No major called ${name}`);
    return { name, href: match.href };
  });
}
