import { describe, expect, it } from "vitest";
import { clemsonMajorCareerPaths } from "@/content/clemson-major-career-paths";
import { clemsonMajorDecisionLenses } from "@/content/clemson-major-decision-lenses";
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
const closedPennStateCampuses = [
  "DuBois",
  "Fayette",
  "New Kensington",
  "Mont Alto",
  "Shenango",
  "Wilkes-Barre",
  "York",
];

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
    expect(schoolMajorDirectoryBySchool["penn-state"]).toHaveLength(83);
    expect(schoolMajorDirectoryBySchool["umass-lowell"]).toHaveLength(28);
    expect(schoolMajorDirectory).toHaveLength(150);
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
    for (const schoolId of ["penn-state", "umass-lowell"] as const) {
      expect(schoolMajorDirectoryBySchool[schoolId].every((record) => !record.variants.some((variant) => variant.requirementsUrl.includes("catalog.clemson.edu")))).toBe(true);
    }
  });

  it("adds concise, individually written decision guidance to all 39 Clemson guides only", () => {
    const ClemsonRecords = schoolMajorDirectoryBySchool.clemson;
    expect(Object.keys(clemsonMajorDecisionLenses)).toHaveLength(39);
    const studyCopy = new Set<string>();
    const realityCopy = new Set<string>();

    for (const record of ClemsonRecords) {
      const presentation = buildMajorDiscoveryPresentation(record);
      const lens = presentation.studentLens;
      expect(lens, record.key).toBeDefined();
      expect(wordCount(lens!.studyExperience), record.key).toBeGreaterThanOrEqual(28);
      expect(wordCount(lens!.studyExperience), record.key).toBeLessThanOrEqual(45);
      expect(wordCount(lens!.oneThingToKnow), record.key).toBeGreaterThanOrEqual(18);
      expect(wordCount(lens!.oneThingToKnow), record.key).toBeLessThanOrEqual(35);
      expect(lens!.questions, record.key).toHaveLength(2);
      for (const question of lens!.questions) {
        expect(wordCount(question), `${record.key}: ${question}`).toBeLessThanOrEqual(18);
      }
      const totalVisibleWords = wordCount(
        `${lens!.studyExperience} ${lens!.oneThingToKnow} ${lens!.questions.join(" ")} ${presentation.midCareerPay.population} ${presentation.midCareerPay.sourceCategory} Group evidence, not a prediction for one student. ${presentation.careerPreparation.summary}`,
      );
      expect(
        totalVisibleWords,
        `${record.key}: ${totalVisibleWords} visible words`,
      ).toBeLessThanOrEqual(140);
      for (const sentence of `${lens!.studyExperience} ${lens!.oneThingToKnow}`.split(/[.!?]+/)) {
        expect(sentence.match(/,/g) ?? [], `${record.key}: ${sentence}`).toHaveLength(sentence.includes(",") ? 1 : 0);
      }
      studyCopy.add(lens!.studyExperience);
      realityCopy.add(lens!.oneThingToKnow);
      expect(presentation.careerPreparation.bachelorsTypicalCount + presentation.careerPreparation.additionalRequirements.length, record.key).toBe(3);
      expect(presentation.midCareerPay.population, record.key).toContain("ages 35–45");
    }

    expect(studyCopy).toHaveLength(39);
    expect(realityCopy).toHaveLength(39);
    for (const schoolId of ["penn-state", "umass-lowell"] as const) {
      for (const record of schoolMajorDirectoryBySchool[schoolId]) expect(buildMajorDiscoveryPresentation(record).studentLens, record.key).toBeUndefined();
    }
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

  it("removes Penn State campuses that are not accepting new students", () => {
    const campuses = schoolMajorDirectoryBySchool["penn-state"].flatMap((record) => record.locations);
    for (const campus of closedPennStateCampuses) expect(campuses).not.toContain(campus);
    expect(getSchoolMajorRecord("penn-state", "surveying-engineering")).toBeUndefined();
  });

  it("preserves legacy Clemson query ids while adding the school parameter", () => {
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
      expect(getMajorDirectoryHref(record!), id).toBe(`/stem-majors?school=clemson&major=${id}`);
    }
  });

  it("builds school-aware Ask handoffs with approved tracks", () => {
    for (const record of schoolMajorDirectory) {
      const url = new URL(buildMajorDiscoveryPresentation(record).askHref, "https://futureofstem.org");
      expect(url.searchParams.get("school"), record.key).toBe(record.schoolId);
      expect(url.searchParams.get("major"), record.key).toBe(record.officialName);
      expect(url.searchParams.get("track"), record.key).toBe(record.askTrack);
      expect(url.searchParams.get("source"), record.key).toBe("major-discovery");
    }
  });
});
