import { describe, expect, it } from "vitest";
import {
  canRenderEvidenceValue,
  getEvidenceMatchLabel,
  getEvidenceStatus,
  majorDiscoveryPresentations,
  type MajorEvidenceClaim,
} from "@/content/major-discovery-presentation";
import { stemTracks } from "@/lib/public-site/contact";

function countWords(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

describe("Major Discovery presentation model", () => {
  it("builds national evidence, related positions, and a validated Ask handoff for all majors", () => {
    expect(majorDiscoveryPresentations).toHaveLength(18);

    for (const presentation of majorDiscoveryPresentations) {
      expect(presentation.program.officialName.trim()).not.toBe("");
      expect(presentation.program.programPageUrl).toMatch(/^https:\/\/www\.clemson\.edu\/degrees\//);
      expect(presentation.program.curriculumLinks.length).toBeGreaterThan(0);
      expect(
        presentation.program.curriculumLinks.every((link) =>
          link.href.startsWith("https://catalog.clemson.edu/preview_program.php"),
        ),
      ).toBe(true);
      expect(presentation.description.status).toBe("verified");
      expect(presentation.description.sourceIds).toEqual(["clemson-program-finder-2026"]);
      expect(presentation.description.sourceLocator).toContain(presentation.program.sourceSlug);
      expect(countWords(presentation.description.displayValue ?? "")).toBeGreaterThanOrEqual(45);
      expect(countWords(presentation.description.displayValue ?? "")).toBeLessThanOrEqual(65);
      expect(presentation.program.cip6).toMatch(/^\d{2}\.\d{4}$/);
      expect(presentation.positions).toHaveLength(3);
      expect(presentation.positions.every((position) => position.status === "verified")).toBe(true);
      expect(presentation.positions.every((position) => /^\d{2}-\d{4}\.\d{2}$/.test(position.socCode ?? ""))).toBe(true);
      expect(presentation.positions.every((position) => position.href.startsWith("https://www.mynextmove.org/"))).toBe(true);
      expect(presentation.positions.every((position) => position.taskSummary.trim().length > 0)).toBe(true);
      expect(presentation.positions.every((position) => position.preparation.trim().length > 0)).toBe(true);

      expect(presentation.pay.status).toBe("verified");
      expect(presentation.pay.metricKind).toBe("major-earnings");
      expect(presentation.pay.sourceIds).toEqual(["nyfed-college-labor-market-2024"]);
      expect(presentation.pay.population).toContain("ages 22-27");
      expect(presentation.pay.value).toMatch(/^\$[\d,]+$/);

      for (const metric of Object.values(presentation.nationalOutcomes)) {
        expect(metric.status).toBe("verified");
        expect(metric.geography).toBe("United States");
        expect(metric.sourceCategory).toBe(presentation.pay.sourceCategory);
        expect(metric.value).toMatch(/^\d+\.\d%$/);
      }

      expect(presentation.verificationPrompts).toHaveLength(3);
      expect(stemTracks).toContain(presentation.program.askTrack);

      const askUrl = new URL(presentation.askHref, "https://futureofstem.org");
      expect(askUrl.pathname).toBe("/ask");
      expect(askUrl.searchParams.get("school")).toBe("clemson");
      expect(askUrl.searchParams.get("major")).toBe(presentation.program.officialName);
      expect(askUrl.searchParams.get("track")).toBe(presentation.program.askTrack);
    }
  });

  it("joins renamed local records to Clemson's current program entries", () => {
    const bioengineering = majorDiscoveryPresentations.find((item) => item.majorId === "bioengineering");
    const materials = majorDiscoveryPresentations.find((item) => item.majorId === "materials-science-engineering");

    expect(bioengineering?.program).toMatchObject({
      officialName: "Biomedical Engineering",
      sourceSlug: "biomedical-engineering",
      programPageUrl: "https://www.clemson.edu/degrees/biomedical-engineering",
    });
    expect(bioengineering?.program.curriculumLinks).toHaveLength(2);
    expect(new URL(bioengineering?.askHref ?? "", "https://futureofstem.org").searchParams.get("major")).toBe(
      "Biomedical Engineering",
    );

    expect(materials?.program).toMatchObject({
      officialName: "Materials Science and Engineering",
      sourceSlug: "materials-science-engineering",
      programPageUrl: "https://www.clemson.edu/degrees/materials-science-engineering",
    });
  });

  it("keeps exact and closest-category mappings visibly distinct", () => {
    const computerScience = majorDiscoveryPresentations.find((item) => item.majorId === "computer-science");
    const bioengineering = majorDiscoveryPresentations.find((item) => item.majorId === "bioengineering");
    const genetics = majorDiscoveryPresentations.find((item) => item.majorId === "genetics");

    expect(computerScience?.pay.evidenceMatch).toBe("exact");
    expect(getEvidenceMatchLabel(computerScience?.pay.evidenceMatch)).toBe("Exact national category");
    expect(bioengineering?.pay.evidenceMatch).toBe("closest-category");
    expect(bioengineering?.pay.sourceCategory).toBe("Miscellaneous Engineering");
    expect(genetics?.pay.evidenceMatch).toBe("closest-category");
    expect(genetics?.pay.sourceCategory).toBe("Miscellaneous Biological Science");
  });

  it("keeps occupation evidence out of the national major-pay slot", () => {
    for (const presentation of majorDiscoveryPresentations) {
      expect(presentation.pay.socCode).toBeUndefined();
      expect(presentation.pay.metricKind).toBe("major-earnings");
      expect(presentation.pay.sourceIds).not.toContain("bls-software-developers");
      expect(presentation.pay.scope).not.toMatch(/Clemson salary|starting salary/i);
    }
  });

  it("publishes only the qualifying limited degree-satisfaction signal", () => {
    const computerScience = majorDiscoveryPresentations.find((item) => item.majorId === "computer-science");
    const materials = majorDiscoveryPresentations.find((item) => item.majorId === "materials-science-engineering");
    const signal = computerScience?.satisfaction.degreeExperience;

    expect(signal).toMatchObject({
      score: 3.2,
      scale: 5,
      respondentCount: 28,
      status: "verified",
      evidenceQuality: "secondary-limited",
      metricKind: "degree-satisfaction",
    });
    expect(signal?.limitations).toMatch(/self-selected/i);
    expect(canRenderEvidenceValue(signal as NonNullable<typeof signal>, "2026-08-10")).toBe(true);
    expect(materials?.satisfaction.degreeExperience).toBeUndefined();
    expect(materials?.satisfaction.missingMessage).toBe("No reliable public degree-experience rating was found.");
  });

  it("hides small-sample and stale numeric evidence", () => {
    const smallSample: MajorEvidenceClaim = {
      id: "small-satisfaction",
      fieldKey: "degree-satisfaction",
      subject: "Test degree",
      evidenceType: "direct",
      displayValue: "4.2/5",
      status: "small-sample",
      sourceIds: ["test-source"],
      scope: "Test survey",
      owner: "Test owner",
    };
    const staleClaim: MajorEvidenceClaim = {
      ...smallSample,
      id: "stale-pay",
      fieldKey: "major-earnings",
      displayValue: "$70,000",
      status: "verified",
      verifiedAt: "2025-01-01",
      reviewBy: "2026-01-01",
    };

    expect(canRenderEvidenceValue(smallSample, "2026-08-10")).toBe(false);
    expect(getEvidenceStatus(staleClaim, "2026-08-10")).toBe("stale");
    expect(canRenderEvidenceValue(staleClaim, "2026-08-10")).toBe(false);
  });

  it("keeps dormant difficulty, workload, anecdote, and universal-happiness fields out of the public model", () => {
    const serialized = JSON.stringify(majorDiscoveryPresentations);

    for (const forbiddenField of [
      "salaryRange",
      "salaryMidpoint",
      "difficulty",
      "difficultyScore",
      "weeklyHoursRange",
      "intensity",
      "happiness",
      "anecdote",
      "careerOutcomeMetric",
      "curriculumClusters",
    ]) {
      expect(serialized).not.toContain(`\"${forbiddenField}\"`);
    }
  });
});
