import { describe, expect, it } from "vitest";
import { clemsonMajorCareerPaths } from "@/content/clemson-major-career-paths";
import { allMajors } from "@/content/all-majors";
import { jobs, jobUrl } from "@/content/major-jobs";
import { notesFor, programFor } from "@/content/major-notes";
import { avoidsMath, searchMajors } from "@/lib/public-site/search-majors";
import {
  clemsonMajorRequirements,
  clemsonMajorRequirementsRelease,
} from "@/content/clemson-major-requirements";
import {
  buildMajorDiscoveryPresentation,
  canRenderEvidenceValue,
} from "@/content/multi-school-major-presentation";
import {
  getMajorDirectoryHref,
  getSchoolMajorRecord,
  schoolMajorDirectory,
  schoolMajorDirectoryBySchool,
} from "@/content/school-major-directory";

const wordCount = (value: string) => value.trim().split(/\s+/).length;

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

describe("three-school Major Discovery inventory", () => {
  it("contains the reviewed official inventory totals", () => {
    expect(schoolMajorDirectoryBySchool.clemson).toHaveLength(39);
    expect(schoolMajorDirectoryBySchool["umass-lowell"]).toHaveLength(28);
    expect(schoolMajorDirectory).toHaveLength(67);
  });

  it("matches Clemson's 2026-27 official college affiliations and direct degree links", () => {
    const clemsonMajors = schoolMajorDirectoryBySchool.clemson;
    expect([...new Set(clemsonMajors.map((major) => major.college))].sort()).toEqual(
      Object.keys(expectedClemsonMajorsByCollege).sort(),
    );

    for (const [college, expectedNames] of Object.entries(expectedClemsonMajorsByCollege)) {
      const actualNames = clemsonMajors
        .filter((major) => major.college === college)
        .map((major) => major.officialName)
        .sort();
      expect(actualNames, college).toEqual([...expectedNames].sort());
    }

    for (const major of clemsonMajors) {
      expect(major.overviewUrl, major.id).toMatch(/^https:\/\/www\.clemson\.edu\/degrees\/[a-z0-9-]+$/);
      expect(
        major.variants.every((variant) =>
          /^https:\/\/(?:www\.clemson\.edu\/degrees\/[a-z0-9-]+|catalog\.clemson\.edu\/preview_program\.php\?)/.test(variant.requirementsUrl),
        ),
        major.id,
      ).toBe(true);
    }
  });

  it("uses collision-safe composite keys and one card per school major", () => {
    const keys = schoolMajorDirectory.map((record) => record.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.every((key) => key.includes(":"))).toBe(true);
  });

  it("keeps every guide fully populated and source-bound", () => {
    for (const record of schoolMajorDirectory) {
      const presentation = buildMajorDiscoveryPresentation(record);
      expect(wordCount(record.description), record.key).toBeGreaterThanOrEqual(45);
      expect(wordCount(record.description), record.key).toBeLessThanOrEqual(65);
      expect(record.overviewUrl, record.key).toMatch(/^https:\/\//);
      expect(record.variants.length, record.key).toBeGreaterThan(0);
      expect(record.variants.every((variant) => variant.admissionStatus === "active"), record.key).toBe(true);
      expect(record.variants.every((variant) => variant.requirementsUrl.startsWith("https://")), record.key).toBe(true);
      expect(presentation.positions, record.key).toHaveLength(3);
      expect(presentation.positions.every((position) => Boolean(position.socCode && position.href && position.sourceLocator)), record.key).toBe(true);
      expect(presentation.appealClaims, record.key).toHaveLength(3);
      expect(presentation.verificationPrompts, record.key).toHaveLength(3);
      expect(presentation.sources.length, record.key).toBeGreaterThanOrEqual(3);
      expect(canRenderEvidenceValue(presentation.midCareerPay), record.key).toBe(true);
      expect(canRenderEvidenceValue(presentation.pay), record.key).toBe(true);
      expect(canRenderEvidenceValue(presentation.nationalOutcomes.unemployment), record.key).toBe(true);
      expect(presentation.pay.sourceCategory, record.key).toBe(record.evidenceProfile.nationalCategory);
      expect(presentation.program.cip6, record.key).toMatch(/^\d{2}\.\d{4}$/);
    }
  });

  it("opens every Clemson requirement action on a current major-specific catalog page", () => {
    const ClemsonRecords = schoolMajorDirectoryBySchool.clemson;
    expect(Object.keys(clemsonMajorRequirements).sort()).toEqual(ClemsonRecords.map((record) => record.id).sort());
    expect(clemsonMajorRequirementsRelease.catalog).toBe("2026-2027 Undergraduate Catalog");
    const requirementUrls: string[] = [];

    for (const record of ClemsonRecords) {
      const expected = clemsonMajorRequirements[record.id as keyof typeof clemsonMajorRequirements];
      expect(record.variants.map((variant) => variant.label), record.key).toEqual(expected.variants.map((variant) => variant.label));
      expect(record.variants.map((variant) => variant.requirementsUrl), record.key).toEqual(expected.variants.map((variant) => variant.href));
      for (const variant of record.variants) {
        const url = new URL(variant.requirementsUrl);
        expect(url.hostname, record.key).toBe("catalog.clemson.edu");
        expect(url.pathname, record.key).toBe("/preview_program.php");
        expect(url.searchParams.get("catoid"), record.key).toBe(clemsonMajorRequirementsRelease.catalogId);
        expect(url.searchParams.get("poid"), record.key).toMatch(/^\d+$/);
        requirementUrls.push(variant.requirementsUrl);
      }
    }

    expect(new Set(requirementUrls)).toHaveLength(requirementUrls.length);
    expect(getSchoolMajorRecord("clemson", "environmental-engineering")?.officialName).toBe("Environmental Engineering");
    expect(getSchoolMajorRecord("clemson", "geology")?.credential).toBe("B.S.");
    for (const schoolId of ["umass-lowell"] as const) {
      expect(schoolMajorDirectoryBySchool[schoolId].every((record) => !record.variants.some((variant) => variant.requirementsUrl.includes("catalog.clemson.edu")))).toBe(true);
    }
  });

  it("has short notes in a student's words for every major at both schools", () => {
    for (const records of Object.values(schoolMajorDirectoryBySchool)) {
      for (const record of records) {
        const notes = notesFor(record.id);
        expect(wordCount(notes.feel), record.key).toBeLessThanOrEqual(45);
        expect(wordCount(notes.know), record.key).toBeLessThanOrEqual(35);
        for (const question of notes.ask) {
          expect(question, record.key).toMatch(/\?$/);
          expect(wordCount(question), `${record.key}: ${question}`).toBeLessThanOrEqual(18);
        }
      }
    }
  });

  it("gives every major its own topics, real job pages and close majors at the same school", () => {
    for (const records of Object.values(schoolMajorDirectoryBySchool)) {
      const study = new Set<string>();
      for (const record of records) {
        const notes = notesFor(record.id);
        expect(notes.study.length, record.key).toBeGreaterThanOrEqual(4);
        study.add(notes.study.join());
        expect(new Set(notes.jobs).size, record.key).toBe(3);
        const near = records.filter((other) => notes.near.includes(programFor(other.id)));
        expect(near.length, record.key).toBeGreaterThanOrEqual(3);
        expect(near, record.key).not.toContain(record);
      }
      expect(study.size).toBe(records.length);
    }
    for (const job of Object.values(jobs)) expect(jobUrl(job) ?? "https://www.mynextmove.org/profile/summary/00-0000.00").toMatch(/summary\/\d{2}-\d{4}\.\d{2}$/);
  });

  it("finds majors by the words a student would type, best match first", () => {
    const top = (query: string) => searchMajors(allMajors, query)[0]?.name;
    const names = (query: string) => searchMajors(allMajors, query).map((major) => major.name);
    expect(top("I like animals")).toBe("Animal and Veterinary Sciences");
    expect(top("nurse")).toBe("Nursing");
    expect(top("cooking")).toBe("Food Science and Human Nutrition");
    expect(top("compsci")).toBe("Computer Science");
    expect(top("com")).toMatch(/^Computer/);
    expect(names("sports")).toContain("Exercise Science");
    expect(names("marine biology")[0]).toMatch(/Biolog/);
    expect(names("art")).toContain("Architecture");
    expect(names("art").join()).not.toMatch(/Intelligence|Math/);
    expect(names("ocean")).not.toContain("Agribusiness");
    for (const query of ["helping people", "building things", "drawing", "PT", "money", "calculus", "space"]) expect(names(query).length, query).toBeGreaterThan(0);
    expect(names("underwater basket weaving")).toEqual([]);
    expect(avoidsMath("I hate math")).toBe(true);
    expect(avoidsMath("math teacher")).toBe(false);
  });

  it("covers every Clemson guide with reliable observed positions and three working related-guide destinations", () => {
    const ClemsonRecords = schoolMajorDirectoryBySchool.clemson;
    expect(Object.keys(clemsonMajorCareerPaths).sort()).toEqual(ClemsonRecords.map((record) => record.id).sort());
    const relatedHrefs: string[] = [];

    for (const record of ClemsonRecords) {
      const path = clemsonMajorCareerPaths[record.id as keyof typeof clemsonMajorCareerPaths];
      const presentation = buildMajorDiscoveryPresentation(record);

      expect(path.unweightedSample, record.key).toBeGreaterThanOrEqual(100);
      expect(path.positions, record.key).toHaveLength(3);
      expect(new Set(path.positions.map((position) => position.title)), record.key).toHaveLength(3);
      for (const position of path.positions) {
        expect(position.unweightedSample, `${record.key}: ${position.title}`).toBeGreaterThanOrEqual(30);
        expect(position.censusSocCode, `${record.key}: ${position.title}`).toMatch(/^\d{6}$/);
      }

      expect(presentation.positions, record.key).toHaveLength(3);
      expect(presentation.positions.every((position) => position.sourceIds.includes("acs-pums-2018-2024-career-paths")), record.key).toBe(true);
      expect(presentation.positions.every((position) => position.href.startsWith("https://")), record.key).toBe(true);
      expect(presentation.careerSource?.censusFieldCodes, record.key).toEqual(path.censusFieldCodes);
      expect(presentation.careerPreparation.summary, record.key).toBe(path.careerPreparationSummary);
      expect(path.careerPreparationSummary.split(/[.!?]+/).filter(Boolean), record.key).toHaveLength(2);

      expect(path.relatedMajorIds, record.key).toHaveLength(3);
      expect(new Set(path.relatedMajorIds), record.key).toHaveLength(3);
      expect(path.relatedMajorIds, record.key).not.toContain(record.id);
      expect(presentation.relatedMajors, record.key).toHaveLength(3);
      for (const related of presentation.relatedMajors) {
        const destination = getSchoolMajorRecord("clemson", related.id);
        expect(destination, `${record.key} -> ${related.id}`).toBeDefined();
        expect(related.href, `${record.key} -> ${related.id}`).toBe(getMajorDirectoryHref(destination!));
        relatedHrefs.push(related.href);
      }

      if (record.id === "health-science") {
        expect(presentation.onetMajorMapUrl, record.key).toBeUndefined();
      } else {
        const onetUrl = new URL(presentation.onetMajorMapUrl!);
        expect(onetUrl.hostname, record.key).toBe("www.onetonline.org");
        expect(onetUrl.pathname, record.key).toBe("/crosswalk/CIP");
        expect(onetUrl.searchParams.get("s"), record.key).toBe(record.evidenceProfile.cip6.replace(".", ""));
      }
    }

    expect(relatedHrefs).toHaveLength(117);
  });

  it("lists majors only for schools with a Future of STEM chapter", () => {
    expect(Object.keys(schoolMajorDirectoryBySchool).sort()).toEqual(["clemson", "umass-lowell"]);
    expect(schoolMajorDirectory.some((record) => (record.schoolId as string) === "penn-state")).toBe(false);
  });

  it("keeps the ids that old links use", () => {
    const legacyIds = [
      "computer-science",
      "computer-information-systems",
      "computer-engineering",
      "electrical-engineering",
      "mechanical-engineering",
      "civil-engineering",
      "chemical-engineering",
      "bioengineering",
      "environmental-engineering",
      "industrial-engineering",
      "materials-science-engineering",
      "biological-sciences",
      "genetics",
      "microbiology",
      "chemistry",
      "physics",
      "geology",
      "mathematical-sciences",
    ];
    for (const id of legacyIds) {
      const record = getSchoolMajorRecord("clemson", id);
      expect(record, id).toBeDefined();
      expect(getMajorDirectoryHref(record!), id).toBe(`/majors/clemson/${id}`);
    }
  });
});
