export const providerReviewDates = {
  verifiedAt: "2026-07-29",
  reviewBy: "2026-09-01",
} as const;

export function formatReviewedDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}
