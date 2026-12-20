import { describe, expect, it } from "vitest";
import {
  contentClaims,
  isClaimPublishable,
  verifiedContentSources,
} from "@/content/source-registry";
import {
  getPublishedMajorGuideIds,
  isMajorGuidePublishable,
  majorGuidePublicationRecords,
  type MajorGuidePublicationRecord,
} from "@/content/major-guide-publication";

describe("verified content registry", () => {
  it("keeps source records complete and attributable", () => {
    expect(verifiedContentSources.length).toBeGreaterThan(0);

    for (const source of verifiedContentSources) {
      expect(source.id.trim()).not.toBe("");
      expect(source.publisher.trim()).not.toBe("");
      expect(source.title.trim()).not.toBe("");
      expect(source.url).toMatch(/^https:\/\//);
      expect(source.claimIds.length).toBeGreaterThan(0);
      expect(source.routes.length).toBeGreaterThan(0);
      expect(source.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(source.reviewBy).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(source.owner.trim()).not.toBe("");
    }
  });

  it("publishes only verified claims with verified registered sources", () => {
    const knownSourceIds = new Set(verifiedContentSources.map((source) => source.id));

    for (const claim of contentClaims) {
      if (isClaimPublishable(claim)) {
        expect(claim.sourceIds.length).toBeGreaterThan(0);
        expect(claim.sourceIds.every((sourceId) => knownSourceIds.has(sourceId))).toBe(true);
      }
    }

    expect(contentClaims.find((claim) => claim.id === "campus-support-availability")?.status).toBe(
      "needs-review",
    );
  });
});

describe("major guide publication gate", () => {
  it("keeps all 18 current guides in draft until human review closes every gap", () => {
    expect(majorGuidePublicationRecords).toHaveLength(18);
    expect(getPublishedMajorGuideIds()).toEqual([]);
    expect(majorGuidePublicationRecords.every((record) => record.status === "draft")).toBe(true);
  });

  it("does not publish a candidate with sources but no accountable reviewer", () => {
    const candidate = majorGuidePublicationRecords.find(
      (record) => record.majorId === "computer-science",
    );

    expect(candidate).toBeDefined();
    expect(candidate?.sourceIds.length).toBeGreaterThan(0);
    expect(candidate && isMajorGuidePublishable(candidate)).toBe(false);
  });

  it("requires verified sources, dates, a reviewer, and no blocking reasons", () => {
    const incomplete: MajorGuidePublicationRecord = {
      majorId: "test-major",
      status: "verified",
      sourceIds: ["missing-source"],
      reviewedBy: "Named reviewer",
      verifiedAt: "2026-07-24",
      reviewBy: "2027-01-15",
      blockingReasons: [],
    };

    expect(isMajorGuidePublishable(incomplete)).toBe(false);
  });
});
