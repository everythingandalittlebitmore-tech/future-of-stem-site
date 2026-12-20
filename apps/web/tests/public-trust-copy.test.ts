import { describe, expect, it } from "vitest";
import {
  formatReviewedDate,
  providerReviewDates,
} from "@/content/content-review-dates";
import {
  approvedTrustCopy,
  campusSupportCopy,
  homeMissionCopy,
  privacySummaryCopy,
  publicStatusCopy,
  publicTerminology,
} from "@/content/public-copy";
import {
  contentClaims,
  verifiedContentSources,
} from "@/content/source-registry";
import { routeDefinition, siteRouteDefinitions } from "@/lib/site";

const providerCheckedLabel = "July 29, 2026";

describe("public trust copy", () => {
  it("publishes exact dated provider wording without promising permanent free access", () => {
    expect(providerReviewDates).toEqual({
      verifiedAt: "2026-07-29",
      reviewBy: "2026-09-01",
    });
    expect(formatReviewedDate(providerReviewDates.verifiedAt)).toBe(providerCheckedLabel);
    expect(approvedTrustCopy.geminiAccess).toBe(
      `File upload requires sign-in. Future of STEM does not charge a fee. Provider access and limits were last checked ${providerCheckedLabel}.`,
    );
    expect(approvedTrustCopy.duckAiAccess).toBe(
      `Duck.ai offers a no-sign-in option. Future of STEM does not charge a fee. Provider access and privacy terms were last checked ${providerCheckedLabel}.`,
    );
    expect(approvedTrustCopy.duckPacketLimit).toBe(
      `Duck.ai Free accepts PDF uploads up to 15 pages. Provider limits were last checked ${providerCheckedLabel}.`,
    );
    expect(approvedTrustCopy.pageCount).toBe("Page count checked locally.");
    expect(approvedTrustCopy.localCompilation).toBe(
      "Packet creation happens on this device. Future of STEM does not charge a fee.",
    );
  });

  it("keeps campus availability explicit and does not promise a local responder", () => {
    expect(campusSupportCopy).toEqual({
      clemson:
        "Clemson tools are available now. Future of STEM reviews questions and routes them to a verified campus responder when one is available.",
      "penn-state":
        "Penn State tools are available now. Until verified Penn State responders join, the Future of STEM founding team reviews questions.",
      "umass-lowell":
        "UMass Lowell tools are available now. Verified local responders are still being recruited, so the founding team reviews questions.",
    });
    expect(Object.values(campusSupportCopy).join(" ")).not.toMatch(
      /guaranteed|response time|responds within/iu,
    );
  });

  it("defines first-use terminology, real ellipses, concise privacy copy, and a plain mission statement", () => {
    expect(publicTerminology).toMatchObject({
      artificialIntelligence: { firstUse: "artificial intelligence (AI)" },
      calendarFile: { firstUse: "calendar file (.ics)" },
      backupFile: { firstUse: "backup file (JSON)" },
      downloadBundle: { firstUse: "download bundle (ZIP)" },
      portableDocument: { firstUse: "Portable Document Format (PDF)" },
    });
    expect(publicStatusCopy).toEqual({
      sending: "Sending\u2026",
      buildingPacket: "Building packet\u2026",
    });
    expect(privacySummaryCopy.outsideServices).toContain(
      "artificial intelligence (AI) provider",
    );
    expect(homeMissionCopy.statement).not.toMatch(/["\u201c\u201d]/u);
    expect(homeMissionCopy.attribution).toBe("Why this student project exists");
  });
});

describe("provider and route source governance", () => {
  it("registers the current provider sources and claims with review dates", () => {
    expect(
      verifiedContentSources.find((source) => source.id === "google-gemini-file-uploads"),
    ).toMatchObject(providerReviewDates);
    expect(
      verifiedContentSources.find((source) => source.id === "duckai-privacy"),
    ).toMatchObject(providerReviewDates);
    expect(
      verifiedContentSources.find((source) => source.id === "duckai-file-upload-limits"),
    ).toMatchObject({
      title: "Does Duck.ai support file uploads?",
      claimIds: ["provider-duckai-file-upload-limit"],
      ...providerReviewDates,
      status: "verified",
    });
    expect(
      contentClaims.find((claim) => claim.id === "provider-duckai-file-upload-limit"),
    ).toMatchObject({
      sourceIds: ["duckai-file-upload-limits"],
      ...providerReviewDates,
      status: "verified",
    });
  });

  it("links every route source and claim identifier to the content registry", () => {
    const knownSourceIds = new Set(verifiedContentSources.map((source) => source.id));
    const knownClaimIds = new Set(contentClaims.map((claim) => claim.id));

    for (const route of siteRouteDefinitions) {
      expect(route.sourceIds.every((sourceId) => knownSourceIds.has(sourceId))).toBe(true);
      expect((route.claimIds ?? []).every((claimId) => knownClaimIds.has(claimId))).toBe(
        true,
      );
    }
  });

  it("describes the draft major directory without calling every listing verified", () => {
    const route = routeDefinition("/stem-majors");

    expect(route?.description).toBe(
      "Browse Clemson STEM program listings, see which detailed guides remain in review, and open official sources where they are available.",
    );
    expect(route?.description).not.toMatch(/verified Clemson STEM program information/iu);
    expect(route?.sourceIds).toHaveLength(10);
    expect(route?.claimIds).toContain("major-guide-publication");
  });
});
