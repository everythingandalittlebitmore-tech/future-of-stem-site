import { describe, expect, it } from "vitest";
import { contentClaims, verifiedContentSources } from "@/content/source-registry";

describe("content source referential integrity", () => {
  it("links every source to a registered claim and every sourced claim to a source", () => {
    const claimIds = new Set(contentClaims.map((claim) => claim.id));
    const sourceIds = new Set(verifiedContentSources.map((source) => source.id));

    for (const source of verifiedContentSources) {
      expect(source.claimIds.every((claimId) => claimIds.has(claimId))).toBe(true);
    }

    for (const claim of contentClaims) {
      expect(claim.sourceIds.every((sourceId) => sourceIds.has(sourceId))).toBe(true);
    }
  });

  it("keeps verified claim and source review dates in chronological order", () => {
    for (const source of verifiedContentSources) {
      expect(Date.parse(source.reviewBy)).toBeGreaterThan(Date.parse(source.verifiedAt));
    }

    for (const claim of contentClaims.filter((entry) => entry.status === "verified")) {
      expect(claim.verifiedAt).toBeDefined();
      expect(claim.reviewBy).toBeDefined();
      expect(Date.parse(claim.reviewBy ?? "")).toBeGreaterThan(Date.parse(claim.verifiedAt ?? ""));
    }
  });
});
