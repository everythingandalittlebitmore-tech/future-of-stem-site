import { verifiedContentSources } from "@/content/source-registry";

export type MajorGuidePublicationStatus = "draft" | "verified";

export interface MajorGuidePublicationRecord {
  majorId: string;
  status: MajorGuidePublicationStatus;
  sourceIds: string[];
  reviewedBy?: string;
  verifiedAt?: string;
  reviewBy?: string;
  blockingReasons: string[];
}

const candidateSourceIds = {
  bioengineering: ["clemson-bioengineering-bs", "bls-biomedical-engineers"],
  "computer-science": ["clemson-computer-science-undergraduate", "bls-software-developers"],
  "mechanical-engineering": ["clemson-mechanical-engineering-bs", "bls-mechanical-engineers"],
  chemistry: ["clemson-chemistry-undergraduate", "bls-chemists-materials-scientists"],
  "mathematical-sciences": ["clemson-mathematical-sciences-degree", "bls-mathematics-field-of-degree"],
} as const;

const candidateDrafts = Object.entries(candidateSourceIds).map(
  ([majorId, sourceIds]): MajorGuidePublicationRecord => ({
    majorId,
    status: "draft",
    sourceIds: [...sourceIds],
    blockingReasons: [
      "No accountable human reviewer is recorded.",
      "Workload, difficulty, satisfaction, student-advice, and outcome claims are not fully supported by the registered sources.",
    ],
  }),
);

const remainingDraftIds = [
  "computer-information-systems",
  "computer-engineering",
  "electrical-engineering",
  "civil-engineering",
  "chemical-engineering",
  "environmental-engineering",
  "industrial-engineering",
  "materials-science-engineering",
  "biological-sciences",
  "genetics",
  "microbiology",
  "physics",
  "geology",
] as const;

const remainingDrafts = remainingDraftIds.map(
  (majorId): MajorGuidePublicationRecord => ({
    majorId,
    status: "draft",
    sourceIds: [],
    blockingReasons: [
      "Curriculum and career sources have not completed the publication review.",
      "No accountable human reviewer is recorded.",
    ],
  }),
);

export const majorGuidePublicationRecords = [...candidateDrafts, ...remainingDrafts] as const;

const verifiedSourceIds = new Set<string>(
  verifiedContentSources.filter((source) => source.status === "verified").map((source) => source.id),
);

export function isMajorGuidePublishable(record: MajorGuidePublicationRecord): boolean {
  return (
    record.status === "verified" &&
    Boolean(record.reviewedBy?.trim()) &&
    Boolean(record.verifiedAt) &&
    Boolean(record.reviewBy) &&
    record.blockingReasons.length === 0 &&
    record.sourceIds.length > 0 &&
    record.sourceIds.every((sourceId) => verifiedSourceIds.has(sourceId))
  );
}

export function getPublishedMajorGuideIds(): string[] {
  return majorGuidePublicationRecords.filter(isMajorGuidePublishable).map((record) => record.majorId);
}

export function getMajorGuidePublicationRecord(majorId: string): MajorGuidePublicationRecord | undefined {
  return majorGuidePublicationRecords.find((record) => record.majorId === majorId);
}
