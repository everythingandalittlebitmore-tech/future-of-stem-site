import { describe, expect, it } from "vitest";
import { listingsFor, majorNames } from "@/content/all-majors";
import { clemsonMajorCareerPaths } from "@/content/clemson-major-career-paths";
import { clemsonMajorRequirements, clemsonMajorRequirementsRelease } from "@/content/clemson-major-requirements";
import { guideFor } from "@/content/major-guide";
import { jobs, jobUrl } from "@/content/major-jobs";
import { notesFor, programFor } from "@/content/major-notes";
import { getMajorDirectoryHref, getSchoolMajorRecord, schoolIds, schoolMajorDirectory, schoolMajorDirectoryBySchool } from "@/content/school-major-directory";
import { avoidsMath, searchMajors } from "@/lib/public-site/search-majors";

const words = (value: string) => value.trim().split(/\s+/).length;
const label = (major: { schoolId: string; id: string }) => `${major.schoolId}:${major.id}`;

const expectedClemsonMajorsByCollege = {
  "College of Agriculture, Forestry and Life Sciences": [
    "Agribusiness",
    "Agricultural Education",
    "Agricultural Mechanization and Business",
    "Animal and Veterinary Sciences",
    "Environmental and Natural Resources",
    "Food Science and Human Nutrition",
    "Forest Resource Management",
    "Horticulture",
    "Packaging Science",
    "Plant and Environmental Sciences",
    "Turfgrass",
    "Wildlife and Fisheries Biology",
  ],
  "College of Architecture, Art and Construction": [
    "Architecture",
    "Construction Science and Management",
    "Landscape Architecture",
  ],
  "College of Behavioral, Social and Health Sciences": ["Health Science", "Nursing"],
  "College of Engineering, Computing and Applied Sciences": [
    "Automotive Engineering",
    "Biomedical Engineering",
    "Biosystems Engineering",
    "Chemical Engineering",
    "Civil Engineering",
    "Computer Engineering",
    "Computer Information Systems",
    "Computer Science",
    "Electrical Engineering",
    "Environmental Engineering",
    "Geology",
    "Industrial Engineering",
    "Materials Science and Engineering",
    "Mechanical Engineering",
  ],
  "College of Science": [
    "Biochemistry",
    "Biological Sciences",
    "Chemistry",
    "Data Science",
    "Genetics",
    "Mathematical Sciences",
    "Microbiology",
    "Physics",
  ],
} as const;

describe("majors at four schools", () => {
  it("lists every major once, at a school with a chapter", () => {
    expect(Object.fromEntries(schoolIds.map((school) => [school, schoolMajorDirectoryBySchool[school].length]))).toEqual({ clemson: 39, mcphs: 21, "umass-lowell": 28, "cu-boulder": 32 });
    expect(new Set(schoolMajorDirectory.map(label)).size).toBe(schoolMajorDirectory.length);
    for (const school of schoolIds) {
      const names = schoolMajorDirectoryBySchool[school].map((major) => major.name);
      expect(new Set(names).size, school).toBe(names.length);
    }
  });

  it("matches Clemson's 2026-27 colleges and catalog", () => {
    const clemson = schoolMajorDirectoryBySchool.clemson;
    for (const [college, names] of Object.entries(expectedClemsonMajorsByCollege)) {
      expect(clemson.filter((major) => major.college === college).map((major) => major.name).sort(), college).toEqual([...names].sort());
    }
    expect(clemsonMajorRequirementsRelease.catalog).toBe("2026-2027 Undergraduate Catalog");
    expect(Object.keys(clemsonMajorRequirements).sort()).toEqual(clemson.map((major) => major.id).sort());
    const links: string[] = [];
    for (const major of clemson) {
      expect(major.page, major.id).toMatch(/^https:\/\/www\.clemson\.edu\/degrees\/[a-z0-9-]+$/);
      expect(major.requirements.length, major.id).toBeGreaterThan(0);
      for (const { href } of major.requirements) {
        expect(href, major.id).toMatch(new RegExp(`^https://catalog\\.clemson\\.edu/preview_program\\.php\\?catoid=${clemsonMajorRequirementsRelease.catalogId}&poid=\\d+$`));
        links.push(href);
      }
    }
    expect(new Set(links).size).toBe(links.length);
  });

  it("links each major to its own school", () => {
    const sites = { clemson: /^https:\/\/www\.clemson\.edu\//, mcphs: /^https:\/\/www\.mcphs\.edu\/academics\/programs\/[a-z-]+$/, "umass-lowell": /^https:\/\/www\.uml\.edu\//, "cu-boulder": /^https:\/\/catalog\.colorado\.edu\/undergraduate\/colleges-schools\/[a-z/-]+\/$/ };
    for (const major of schoolMajorDirectory) {
      expect(major.page, label(major)).toMatch(sites[major.schoolId]);
      expect(major.degree, label(major)).toMatch(/^[A-Z][A-Za-z.]*\.( or [A-Z.]+)?$/);
      expect(major.college.length, label(major)).toBeGreaterThan(5);
    }
  });

  it("fills in every guide: a line, three jobs, three similar majors at the same school, advice", () => {
    for (const major of schoolMajorDirectory) {
      const guide = guideFor(major);
      const at = label(major);
      expect(words(guide.line), at).toBeLessThanOrEqual(12);
      expect(guide.line, at).toMatch(/\.$/);
      if (guide.classes) expect(words(guide.classes), at).toBeLessThanOrEqual(24);
      expect(new Set(guide.jobs.list.map((job) => job.title)).size, at).toBe(3);
      expect(guide.jobs.list.every((job) => !job.href || job.href.startsWith("https://")), at).toBe(true);
      expect(new Set(guide.similar.map((other) => other.id)).size, at).toBe(3);
      expect(guide.similar.every((other) => other.schoolId === major.schoolId && other.id !== major.id), at).toBe(true);
      expect(words(guide.know), at).toBeLessThanOrEqual(28);
      expect(guide.ask, at).toHaveLength(2);
      for (const question of guide.ask) expect(question, at).toMatch(/\?$/);
      if (guide.numbers) for (const value of [guide.numbers.early, guide.numbers.mid]) expect(value, at).toMatch(/^\$\d{2,3},\d{3}$/);
    }
    for (const job of Object.values(jobs)) expect(jobUrl(job) ?? "https://www.mynextmove.org/profile/summary/00-0000.00").toMatch(/summary\/\d{2}-\d{4}\.\d{2}$/);
  });

  it("never uses one sentence for two majors, or cuts one off", () => {
    const used = new Map<string, string>();
    for (const major of schoolMajorDirectory) {
      const program = programFor(major.id);
      const guide = guideFor(major);
      for (const sentence of [guide.line, guide.know, ...guide.ask]) {
        expect(used.get(sentence) ?? program, `${program}: ${sentence}`).toBe(program);
        expect(sentence, program).not.toMatch(/…|—| – /);
        used.set(sentence, program);
      }
    }
  });

  it("says what a number counts when it isn't quite this major", () => {
    const numbers = (school: (typeof schoolIds)[number], id: string) => guideFor(getSchoolMajorRecord(school, id)!).numbers;
    expect(numbers("clemson", "mechanical-engineering")).toMatchObject({ early: "$80,000", mid: "$120,000", unemployed: "4.4%", noDegreeNeeded: "20.1%", graduateDegree: "39.1%", group: undefined });
    expect(numbers("clemson", "bioengineering")?.group).toBe("smaller engineering majors");
    expect(numbers("mcphs", "health-psychology")).toMatchObject({ early: "$45,000", group: "psychology" });
    expect(numbers("cu-boulder", "geography")).toMatchObject({ early: "$50,000", group: undefined });
    expect(numbers("mcphs", "pharmacy")).toBeUndefined();
  });

  it("says which jobs take more school than this degree", () => {
    const needs = (school: (typeof schoolIds)[number], id: string) => Object.fromEntries(guideFor(getSchoolMajorRecord(school, id)!).jobs.list.map((job) => [job.title, job.needs]));
    expect(needs("clemson", "biological-sciences")).toEqual({ Physician: "more school", "Registered nurse": "nursing degree", Pharmacist: "more school" });
    expect(needs("clemson", "nursing")["Registered nurse"]).toBeUndefined();
    expect(needs("mcphs", "pharmacy").Pharmacist).toBeUndefined();
    expect(needs("mcphs", "nursing")["Nurse practitioner"]).toBe("more school");
    expect(needs("umass-lowell", "nutritional-science").Dietitian).toBe("more school");
    expect(needs("clemson", "computer-science")).not.toContain("more school");
    for (const major of schoolMajorDirectory) for (const job of guideFor(major).jobs.list) {
      if (/doctor|physician|pharmacist$|dentist|therapist$|psycholog|veterinarian$|neurolog/i.test(job.title) && !/^Radiation/.test(job.title) && major.id !== "pharmacy") expect(job.needs, `${label(major)}: ${job.title}`).toBe("more school");
    }
  });

  it("takes pay from the group that matches the jobs", () => {
    const group = (id: string) => guideFor(getSchoolMajorRecord("clemson", id)!).numbers;
    expect(group("automotive-engineering")).toMatchObject({ early: "$80,000", group: "mechanical engineering" });
    expect(group("plant-environmental-sciences")).toMatchObject({ early: group("horticulture")!.early, group: "animal and plant sciences" });
    expect(group("agricultural-education")).toMatchObject({ early: "$45,300", mid: "$62,000", group: "secondary education" });
  });

  it("lists classes so the last \"and\" is clear", () => {
    expect(guideFor(getSchoolMajorRecord("clemson", "civil-engineering")!).classes).toBe("Classes include structures, roads and traffic, water systems, and soils and foundations.");
    expect(guideFor(getSchoolMajorRecord("clemson", "biological-sciences")!).classes).toBe("Classes include cells, genetics, evolution and ecology.");
  });

  it("uses counted jobs for Clemson and calls the others related", () => {
    for (const major of schoolMajorDirectory) expect(guideFor(major).jobs.title, label(major)).toBe(major.schoolId === "clemson" ? "Most common jobs" : "Related jobs");
    for (const major of schoolMajorDirectoryBySchool.clemson) {
      const path = clemsonMajorCareerPaths[major.id as keyof typeof clemsonMajorCareerPaths];
      expect(path.unweightedSample, major.id).toBeGreaterThanOrEqual(100);
      for (const position of path.positions) expect(position.unweightedSample, `${major.id}: ${position.title}`).toBeGreaterThanOrEqual(30);
      expect(guideFor(major).jobs.list.map((job) => job.title)).toEqual(path.positions.map((position) => position.title));
    }
  });

  it("finds majors by the words a student would type, best match first", () => {
    const names = (query: string, school: (typeof schoolIds)[number] = "clemson") => searchMajors(listingsFor(school), query).map((major) => major.name);
    expect(names("I like animals")[0]).toBe("Animal and Veterinary Sciences");
    expect(names("nurse")[0]).toBe("Nursing");
    expect(names("cooking")[0]).toBe("Food Science and Human Nutrition");
    expect(names("compsci")[0]).toBe("Computer Science");
    expect(names("com")[0]).toMatch(/^Computer/);
    expect(names("sports", "umass-lowell")).toContain("Exercise Science");
    expect(names("marine biology")[0]).toMatch(/Biolog/);
    expect(names("art")).toContain("Architecture");
    expect(names("art").join()).not.toMatch(/Intelligence|Math/);
    expect(names("ocean")).not.toContain("Agribusiness");
    expect(names("ultrasound", "mcphs")[0]).toBe("Diagnostic Medical Sonography");
    expect(names("dentist", "mcphs")[0]).toBe("Dental Hygiene");
    expect(names("space", "cu-boulder").slice(0, 2).sort()).toEqual(["Aerospace Engineering Sciences", "Astrophysical and Planetary Sciences"]);
    expect(names("video games", "cu-boulder")).toContain("Creative Technology and Design");
    for (const query of ["helping people", "building things", "drawing", "PT", "money", "calculus", "space"]) expect(names(query).length, query).toBeGreaterThan(0);
    expect(names("biolgy")[0]).toBe("Biological Sciences");
    expect(names("enginering").length).toBeGreaterThan(10);
    expect(names("pharmasist")).toContain("Biochemistry");
    expect(names("mecanical enginering")[0]).toBe("Mechanical Engineering");
    expect(names("surgeon")).toContain("Biological Sciences");
    expect(names("doctor")).toContain("Health Science");
    expect(names("nursng")[0]).toBe("Nursing");
    expect(names("compter science")[0]).toBe("Computer Science");
    // A real word this school doesn't have isn't a misspelling.
    for (const query of ["brain", "dance", "fashion", "lawyer", "painting"]) expect(names(query), query).toEqual([]);
    expect(names("underwater basket weaving")).toEqual([]);
    expect(avoidsMath("I hate math")).toBe(true);
    expect(avoidsMath("math teacher")).toBe(false);
  });

  it("offers each name once on Ask a student", () => {
    expect(new Set(majorNames).size).toBe(majorNames.length);
    for (const major of schoolMajorDirectory) expect(majorNames).toContain(major.name);
  });

  it("keeps the ids that old links use", () => {
    for (const id of ["computer-science", "computer-information-systems", "computer-engineering", "electrical-engineering", "mechanical-engineering", "civil-engineering", "chemical-engineering", "bioengineering", "environmental-engineering", "industrial-engineering", "materials-science-engineering", "biological-sciences", "genetics", "microbiology", "chemistry", "physics", "geology", "mathematical-sciences"]) {
      expect(getMajorDirectoryHref(getSchoolMajorRecord("clemson", id)!), id).toBe(`/majors/clemson/${id}`);
      expect(notesFor(id).line, id).toBeTruthy();
    }
  });
});
