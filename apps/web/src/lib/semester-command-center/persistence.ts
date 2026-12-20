import { z } from "zod";
import {
  MAX_AI_IMPORT_BYTES,
  semesterCommandCenterBackupV1Schema,
  utf8ByteLength,
} from "./schema";
import type { SemesterCommandCenterBackupV1, SemesterSettings } from "./types";

const MODEL_KEY = "fos-semester-command-center-v1";
const PREFERENCES_KEY = "fos-semester-command-center-preferences-v1";
const LEGACY_MODEL_KEY = "fos-course-toolkit-model";

const preferencesSchema = z.object({
  schoolId: z.string().max(64).optional(),
  school: z.string().max(240),
  termName: z.string().max(120).optional(),
  startDate: z.string().max(10).optional(),
  classesEndDate: z.string().max(10).optional(),
  finalsStartDate: z.string().max(10).optional(),
  endDate: z.string().max(10).optional(),
  timeZone: z.string().max(100),
  standardReminderDays: z.number().int().min(0).max(60),
  finalReminderDays: z.number().int().min(0).max(60),
  noClassDates: z.array(z.string().max(10)).max(128).optional(),
  scheduleOverrides: z.array(z.object({
    date: z.string().max(10),
    usesWeekday: z.string().max(16),
    replacesWeekday: z.string().max(16),
    label: z.string().max(240),
  })).max(32).optional(),
  presetSourceUrl: z.string().url().max(2_048).optional(),
  presetVerifiedAt: z.string().max(20).optional(),
});

export type LoadModelResult =
  | { status: "empty" }
  | { status: "restored"; model: SemesterCommandCenterBackupV1 }
  | { status: "incompatible"; message: string }
  | { status: "invalid"; message: string };

export type SaveStorageResult =
  | { status: "saved" }
  | { status: "invalid"; message: string }
  | { status: "quota_exceeded"; message: string }
  | { status: "unavailable"; message: string };

export function saveModel(model: SemesterCommandCenterBackupV1): SaveStorageResult {
  const validated = semesterCommandCenterBackupV1Schema.safeParse(model);
  if (!validated.success) {
    return {
      status: "invalid",
      message: "This structured draft could not be saved because it contains invalid or oversized data. Downloads still work.",
    };
  }
  const serialized = JSON.stringify(validated.data);
  if (serialized.length > MAX_AI_IMPORT_BYTES || utf8ByteLength(serialized) > MAX_AI_IMPORT_BYTES) {
    return {
      status: "quota_exceeded",
      message: "This structured draft is larger than the 5 MB local safety limit. Download a backup before refreshing.",
    };
  }
  try {
    localStorage.setItem(MODEL_KEY, serialized);
    return { status: "saved" };
  } catch (error) {
    if (isQuotaExceeded(error)) {
      return {
        status: "quota_exceeded",
        message: "Browser storage is full. Download a backup before refreshing; original files are still memory-only.",
      };
    }
    return {
      status: "unavailable",
      message: "This browser could not save the structured draft. Downloads still work.",
    };
  }
}

export function loadModel(): LoadModelResult {
  let value: string | null;
  try {
    value = localStorage.getItem(MODEL_KEY);
  } catch {
    return {
      status: "invalid",
      message: "Saved semester data is unavailable in this browser. Original files were never stored.",
    };
  }
  if (!value) return { status: "empty" };
  if (value.length > MAX_AI_IMPORT_BYTES || utf8ByteLength(value) > MAX_AI_IMPORT_BYTES) {
    safelyRemove(MODEL_KEY);
    return {
      status: "invalid",
      message: "An oversized saved draft was removed safely. Original files were never stored.",
    };
  }
  try {
    const parsed: unknown = JSON.parse(value);
    if (!isRecord(parsed) || parsed.schemaVersion !== 1) {
      safelyRemove(MODEL_KEY);
      return {
        status: "incompatible",
        message: "A draft from an unsupported version was ignored. Add the original files again or import a current JSON backup.",
      };
    }
    const validated = semesterCommandCenterBackupV1Schema.safeParse(parsed);
    if (!validated.success) throw new Error("Invalid structured semester envelope");
    return { status: "restored", model: validated.data as SemesterCommandCenterBackupV1 };
  } catch {
    safelyRemove(MODEL_KEY);
    return {
      status: "invalid",
      message: "A damaged saved draft was removed safely. Original files were never stored.",
    };
  }
}

export function savePreferences(settings: SemesterSettings): SaveStorageResult {
  const validated = preferencesSchema.safeParse({
    schoolId: settings.schoolId,
    school: settings.school,
    termName: settings.termName,
    startDate: settings.startDate,
    classesEndDate: settings.classesEndDate,
    finalsStartDate: settings.finalsStartDate,
    endDate: settings.endDate,
    timeZone: settings.timeZone,
    standardReminderDays: settings.standardReminderDays,
    finalReminderDays: settings.finalReminderDays,
    noClassDates: settings.noClassDates,
    scheduleOverrides: settings.scheduleOverrides,
    presetSourceUrl: settings.presetSourceUrl,
    presetVerifiedAt: settings.presetVerifiedAt,
  });
  if (!validated.success) {
    return { status: "invalid", message: "These semester preferences could not be saved." };
  }
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(validated.data));
    return { status: "saved" };
  } catch (error) {
    if (isQuotaExceeded(error)) {
      return { status: "quota_exceeded", message: "Browser storage is full, so these preferences were not saved." };
    }
    return { status: "unavailable", message: "This browser could not save semester preferences." };
  }
}

export function loadPreferences(): Partial<SemesterSettings> {
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    if (!raw || raw.length > 4_096) return {};
    const validated = preferencesSchema.safeParse(JSON.parse(raw));
    return validated.success ? validated.data : {};
  } catch {
    return {};
  }
}

export function clearSemesterData(): void {
  safelyRemove(MODEL_KEY);
  safelyRemove(PREFERENCES_KEY);
  safelyRemove(LEGACY_MODEL_KEY);
  try {
    for (let index = localStorage.length - 1; index >= 0; index -= 1) {
      const key = localStorage.key(index);
      if (key?.startsWith("fos-google-calendar-")) safelyRemove(key);
    }
  } catch {
    // Storage can be unavailable in restricted browser contexts. Clearing remains best-effort.
  }
}

function safelyRemove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // A recovery message is returned by the calling operation when storage itself is unavailable.
  }
}

function isQuotaExceeded(error: unknown): boolean {
  if (!(error instanceof DOMException)) return false;
  return error.name === "QuotaExceededError"
    || error.name === "NS_ERROR_DOM_QUOTA_REACHED"
    || error.code === 22
    || error.code === 1014;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
