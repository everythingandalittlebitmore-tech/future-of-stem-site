import { GRADE_PLANNER_LIMITS, createGradeCourseV2, gradeCourseV2Schema, pointsPlannerDraftSchema, type GradeCourseV2, type PointsPlannerDraft } from "./schema";

export const GRADE_PLANNER_STORAGE_KEY = "fos-grade-planner-points-preview-v1";
export const GRADE_PLANNER_LEGACY_STORAGE_KEYS = [GRADE_PLANNER_STORAGE_KEY, "fos-grade-planner-v1", "fos-grade-planner-course-v1", "fos-grade-course-v2"] as const;
export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export type GradePlannerSession = { course: GradeCourseV2; startedAt: string; revision: number };
export function createGradePlannerSession(now: Date = new Date()): GradePlannerSession { const startedAt = now.toISOString(); return { course: createGradeCourseV2(now), startedAt, revision: 0 }; }
export function replaceSessionCourse(session: GradePlannerSession, course: GradeCourseV2): GradePlannerSession { return { ...session, course: gradeCourseV2Schema.parse(course), revision: session.revision + 1 }; }
export function clearGradePlannerSession(_session?: GradePlannerSession, now: Date = new Date()): GradePlannerSession { return createGradePlannerSession(now); }
export function clearLegacyGradePlannerStorage(storage: Pick<StorageLike, "removeItem"> = localStorage): { removedKeys: readonly string[]; unavailable: boolean } {
  let unavailable = false;
  GRADE_PLANNER_LEGACY_STORAGE_KEYS.forEach((key) => { try { storage.removeItem(key); } catch { unavailable = true; } });
  return { removedKeys: GRADE_PLANNER_LEGACY_STORAGE_KEYS, unavailable };
}

// V1 explicit-storage compatibility only. V2 session helpers never read or write storage.
export type SaveGradePlannerResult = { status: "saved" } | { status: "invalid" | "quota_exceeded" | "unavailable"; message: string };
export type LoadGradePlannerResult = { status: "empty" } | { status: "restored"; draft: PointsPlannerDraft } | { status: "invalid"; message: string };
export function saveGradePlannerDraft(draft: PointsPlannerDraft, storage: StorageLike = localStorage): SaveGradePlannerResult {
  const parsed = pointsPlannerDraftSchema.safeParse(draft);
  if (!parsed.success) return { status: "invalid", message: "The planner contains invalid data and was not saved." };
  const serialized = JSON.stringify(parsed.data);
  if (new TextEncoder().encode(serialized).byteLength > GRADE_PLANNER_LIMITS.storageBytes) return { status: "invalid", message: "The planner exceeds the local storage safety limit." };
  try { storage.setItem(GRADE_PLANNER_STORAGE_KEY, serialized); return { status: "saved" }; }
  catch (error) { if (isQuotaExceeded(error)) return { status: "quota_exceeded", message: "Browser storage is full. Keep this tab open while you copy the values you need." }; return { status: "unavailable", message: "This browser could not save the planner." }; }
}
export function loadGradePlannerDraft(storage: StorageLike = localStorage): LoadGradePlannerResult {
  let raw: string | null;
  try { raw = storage.getItem(GRADE_PLANNER_STORAGE_KEY); } catch { return { status: "invalid", message: "Saved Grade Planner data is unavailable in this browser." }; }
  if (!raw) return { status: "empty" };
  if (new TextEncoder().encode(raw).byteLength > GRADE_PLANNER_LIMITS.storageBytes) { safeRemove(storage, GRADE_PLANNER_STORAGE_KEY); return { status: "invalid", message: "An oversized saved planner was removed safely." }; }
  try { return { status: "restored", draft: pointsPlannerDraftSchema.parse(JSON.parse(raw)) }; } catch { safeRemove(storage, GRADE_PLANNER_STORAGE_KEY); return { status: "invalid", message: "A damaged or unsupported saved planner was removed safely." }; }
}
export function clearGradePlannerData(storage: Pick<StorageLike, "removeItem"> = localStorage): void { clearLegacyGradePlannerStorage(storage); }
function safeRemove(storage: Pick<StorageLike, "removeItem">, key: string): void { try { storage.removeItem(key); } catch { /* best effort */ } }
function isQuotaExceeded(error: unknown): boolean { if (typeof DOMException !== "undefined" && error instanceof DOMException) return error.name === "QuotaExceededError" || error.name === "NS_ERROR_DOM_QUOTA_REACHED" || error.code === 22 || error.code === 1014; return Boolean(error && typeof error === "object" && "name" in error && (error as { name?: string }).name === "QuotaExceededError"); }
