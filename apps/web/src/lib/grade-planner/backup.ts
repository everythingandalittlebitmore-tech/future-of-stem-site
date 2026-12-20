import { z } from "zod";
import { GRADE_PLANNER_LIMITS, gradeCourseV2Schema, type GradeCourseV2 } from "./schema";

export const gradeCourseBackupV2Schema = z.object({ format: z.literal("fos-grade-course"), version: z.literal(2), exportedAt: z.string().datetime({ offset: true }).max(64), course: gradeCourseV2Schema }).strict();
export type GradeCourseBackupV2 = z.infer<typeof gradeCourseBackupV2Schema>;
export type GradeCourseBackupInspection = { course: GradeCourseV2; exportedAt: string; bytes: number };
export class GradeCourseBackupError extends Error { constructor(message: string) { super(message); this.name = "GradeCourseBackupError"; } }

export function exportGradeCourseBackup(course: GradeCourseV2, exportedAt: string = course.updatedAt): string {
  const envelope = gradeCourseBackupV2Schema.parse({ format: "fos-grade-course", version: 2, exportedAt, course });
  const json = JSON.stringify(envelope, null, 2); assertBackupSize(json); return json;
}
export function importGradeCourseBackup(raw: string): GradeCourseV2 { return inspectGradeCourseBackup(raw).course; }
export function inspectGradeCourseBackup(raw: string): GradeCourseBackupInspection {
  assertBackupSize(raw); let value: unknown;
  try { value = JSON.parse(raw); } catch { throw new GradeCourseBackupError("This backup is not valid JSON."); }
  const parsed = gradeCourseBackupV2Schema.safeParse(value);
  if (!parsed.success) { const details = parsed.error.issues.slice(0, 8).map((issue) => `${issue.path.join(".") || "backup"}: ${issue.message}`).join("; "); throw new GradeCourseBackupError(`This is not a valid Grade Planner V2 backup. ${details}`); }
  return { course: parsed.data.course, exportedAt: parsed.data.exportedAt, bytes: byteLength(raw) };
}
function assertBackupSize(raw: string): void { if (raw.length > GRADE_PLANNER_LIMITS.backupBytes || byteLength(raw) > GRADE_PLANNER_LIMITS.backupBytes) throw new GradeCourseBackupError("This backup exceeds the 256 KB safety limit."); }
function byteLength(value: string): number { return new TextEncoder().encode(value).byteLength; }
