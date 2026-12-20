import { z } from "zod";
import {
  EVENT_TYPES,
  type Course,
  type ImportDiagnostic,
  type SemesterCommandCenterBackupV1,
  type SemesterEvent,
  type SemesterImportResult,
  type SemesterSettings,
  type SourceReference,
  type SourceSummary,
} from "./types";

export const MAX_AI_IMPORT_BYTES = 5 * 1024 * 1024;
export const SCC_LIMITS = {
  courses: 20,
  events: 500,
  meetingsPerCourse: 16,
  instructorsPerCourse: 16,
  linksPerCourse: 32,
  gradingCategoriesPerCourse: 32,
  policiesPerCourse: 64,
  sourceReferencesPerRecord: 8,
  unresolved: 200,
  id: 160,
  courseCode: 32,
  title: 240,
  location: 240,
  description: 4_000,
  evidenceExcerpt: 400,
  conflictOrUnresolvedText: 1_000,
  recurrence: 500,
} as const;

const bounded = (maximum: number) => z.string().max(maximum);
const optionalBounded = (maximum: number) => bounded(maximum).optional();
const idSchema = bounded(SCC_LIMITS.id);
const titleSchema = bounded(SCC_LIMITS.title);
const locationSchema = bounded(SCC_LIMITS.location);
const dateSchema = bounded(10);
const timeSchema = bounded(5);
const urlInputSchema = bounded(2_048);

const referenceSchema = z.object({
  sourceId: optionalBounded(SCC_LIMITS.id),
  fileName: titleSchema.default("Unknown source"),
  page: z.coerce.number().int().positive().optional(),
  snippet: optionalBounded(SCC_LIMITS.evidenceExcerpt),
});

const meetingSchema = z.object({
  id: idSchema.optional(),
  days: z.array(bounded(16)).max(7).default([]),
  startTime: timeSchema.optional(),
  endTime: timeSchema.optional(),
  location: locationSchema.optional(),
  startsOn: dateSchema.optional(),
  endsOn: dateSchema.optional(),
  needsReview: z.boolean().default(false),
  sourceReferences: z.array(referenceSchema).max(SCC_LIMITS.sourceReferencesPerRecord).default([]),
});

const instructorSchema = z.object({
  name: titleSchema.default(""),
  email: optionalBounded(320),
  officeHours: optionalBounded(SCC_LIMITS.conflictOrUnresolvedText),
});

const usefulLinkInputSchema = z.object({
  label: titleSchema,
  url: urlInputSchema,
});

const gradingCategorySchema = z.object({
  label: titleSchema,
  weight: z.coerce.number().min(0).max(100).optional(),
});

const courseSchema = z.object({
  id: idSchema.optional(),
  code: bounded(SCC_LIMITS.courseCode).default(""),
  title: titleSchema.default(""),
  section: optionalBounded(64),
  instructors: z.array(instructorSchema).max(SCC_LIMITS.instructorsPerCourse).default([]),
  meetings: z.array(meetingSchema).max(SCC_LIMITS.meetingsPerCourse).default([]),
  importantLinks: z.array(usefulLinkInputSchema).max(SCC_LIMITS.linksPerCourse).default([]),
  gradingCategories: z.array(gradingCategorySchema).max(SCC_LIMITS.gradingCategoriesPerCourse).default([]),
  policies: z.array(bounded(SCC_LIMITS.conflictOrUnresolvedText)).max(SCC_LIMITS.policiesPerCourse).default([]),
  sourceReferences: z.array(referenceSchema).max(SCC_LIMITS.sourceReferencesPerRecord).default([]),
});

const eventSchema = z.object({
  id: idSchema.optional(),
  courseId: idSchema.default(""),
  title: titleSchema.default(""),
  type: bounded(64).default("unknown"),
  description: optionalBounded(SCC_LIMITS.description),
  startDate: dateSchema.default(""),
  startTime: timeSchema.optional(),
  endDate: dateSchema.optional(),
  endTime: timeSchema.optional(),
  allDay: z.boolean().default(true),
  location: locationSchema.optional(),
  recurrence: optionalBounded(SCC_LIMITS.recurrence),
  reminderDaysBefore: z.coerce.number().int().min(0).max(60).nullable().optional(),
  importance: z.enum(["routine", "major", "extra-credit", "unknown"]).optional(),
  gradeWeightPercent: z.coerce.number().min(0).max(100).optional(),
  isExtraCredit: z.boolean().optional(),
  confidence: z.enum(["high", "medium", "low"]).default("medium"),
  needsReview: z.boolean().default(false),
  conflictNotes: optionalBounded(SCC_LIMITS.conflictOrUnresolvedText),
  sourceReferences: z.array(referenceSchema).max(SCC_LIMITS.sourceReferencesPerRecord).default([]),
});

const unresolvedInputSchema = z.union([
  bounded(SCC_LIMITS.conflictOrUnresolvedText),
  z.object({ detail: bounded(SCC_LIMITS.conflictOrUnresolvedText) }),
]);

const extractionSchema = z.object({
  courses: z.array(courseSchema).max(SCC_LIMITS.courses).default([]),
  events: z.array(eventSchema).max(SCC_LIMITS.events).default([]),
  unresolved: z.array(unresolvedInputSchema).max(SCC_LIMITS.unresolved).default([]),
});

const semesterSettingsSchema = z.object({
  schoolId: idSchema.optional(),
  school: titleSchema,
  termName: titleSchema,
  startDate: dateSchema,
  classesEndDate: dateSchema.optional(),
  finalsStartDate: dateSchema.optional(),
  endDate: dateSchema,
  timeZone: bounded(100),
  standardReminderDays: z.number().int().min(0).max(60),
  finalReminderDays: z.number().int().min(0).max(60),
  noClassDates: z.array(dateSchema).max(366).optional(),
  scheduleOverrides: z.array(z.object({
    date: dateSchema,
    usesWeekday: bounded(16),
    replacesWeekday: bounded(16),
    label: titleSchema,
  })).max(100).optional(),
  presetSourceUrl: urlInputSchema.refine(isSafeHttpUrl, "Only absolute http or https URLs are allowed.").optional(),
  presetVerifiedAt: dateSchema.optional(),
});

const sourceSummarySchema = z.object({
  id: idSchema,
  fileName: titleSchema,
  mimeType: bounded(160),
  size: z.number().int().min(0).max(25 * 1024 * 1024),
  pageCount: z.number().int().positive().max(10_000).optional(),
  classification: z.enum(["syllabus", "schedule", "other"]),
  status: z.enum(["ready", "extracting", "text-extracted", "visual-required", "warning", "failed"]),
  warning: optionalBounded(SCC_LIMITS.conflictOrUnresolvedText),
});

const normalizedMeetingSchema = meetingSchema.extend({
  id: idSchema,
  courseId: idSchema,
});

const normalizedCourseSchema = courseSchema.extend({
  id: idSchema,
  color: bounded(32),
  meetings: z.array(normalizedMeetingSchema).max(SCC_LIMITS.meetingsPerCourse),
  importantLinks: z.array(z.object({
    label: titleSchema,
    url: urlInputSchema.refine(isSafeHttpUrl, "Only absolute http or https URLs are allowed."),
  })).max(SCC_LIMITS.linksPerCourse),
});

const normalizedEventSchema = eventSchema.extend({
  id: idSchema,
  courseId: idSchema,
  type: z.enum([...EVENT_TYPES, "unknown"]),
  originalType: optionalBounded(64),
  calendarInclusion: z.enum(["default", "include", "exclude"]).optional(),
  approval: z.enum(["draft", "approved", "excluded"]),
});

const reviewIssueSchema = z.object({
  id: idSchema,
  targetType: z.enum(["event", "meeting", "course"]),
  targetId: idSchema,
  kind: z.enum(["needs-review", "duplicate", "conflict", "invalid", "unresolved"]),
  title: titleSchema,
  detail: bounded(SCC_LIMITS.conflictOrUnresolvedText),
  relatedIds: z.array(idSchema).max(32).optional(),
  resolved: z.boolean(),
});

export const semesterCommandCenterBackupV1Schema = z.object({
  schemaVersion: z.literal(1),
  generatedAt: bounded(64),
  semester: semesterSettingsSchema,
  sources: z.array(sourceSummarySchema).max(15),
  courses: z.array(normalizedCourseSchema).max(SCC_LIMITS.courses),
  events: z.array(normalizedEventSchema).max(SCC_LIMITS.events),
  issues: z.array(reviewIssueSchema).max(1_000),
  unresolved: z.array(bounded(SCC_LIMITS.conflictOrUnresolvedText)).max(SCC_LIMITS.unresolved),
  calendarPreferences: z.object({
    mode: z.enum(["exclude-homework", "include-homework", "custom"]),
    homeworkCourseIds: z.array(idSchema).max(SCC_LIMITS.courses),
  }).optional(),
});

const colors = ["#006b63", "#b42318", "#8a5a0a", "#175cd3", "#6941c6", "#067647"];

export function stableId(input: string): string {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `scc_${(hash >>> 0).toString(16)}`;
}

export function utf8ByteLength(value: string): number {
  return new TextEncoder().encode(value).byteLength;
}

export function assertAiImportSize(raw: string): void {
  if (raw.length > MAX_AI_IMPORT_BYTES || utf8ByteLength(raw) > MAX_AI_IMPORT_BYTES) {
    throw new Error("The AI response is larger than the 5 MB safety limit. Import one course batch at a time.");
  }
}

export function validateAiImportFile(file: Pick<File, "size">): string | undefined {
  return file.size > MAX_AI_IMPORT_BYTES
    ? "This JSON file is larger than the 5 MB safety limit. Import one course batch at a time."
    : undefined;
}

export function extractJsonObject(raw: string): unknown {
  assertAiImportSize(raw);
  const cleaned = raw.replace(/^\s*```(?:json)?/i, "").replace(/```\s*$/i, "").trim();
  const start = cleaned.indexOf("{");
  if (start < 0) throw new Error("No JSON object was found. Paste the complete JSON response from the AI.");
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < cleaned.length; index += 1) {
    const char = cleaned[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === "{") depth += 1;
    else if (char === "}") {
      depth -= 1;
      if (depth === 0) return JSON.parse(cleaned.slice(start, index + 1));
    }
  }
  throw new Error("The AI response ended before the JSON object was complete. Copy the compact repair prompt below, then paste the replacement response here.");
}

export function normalizeAiResponse(raw: string, semester: SemesterSettings, sources: SourceSummary[]): SemesterImportResult {
  const extracted = extractJsonObject(raw);
  const parsed = extractionSchema.safeParse(extracted);
  if (!parsed.success) {
    const details = parsed.error.issues.slice(0, 12).map((issue) => `${issue.path.join(".") || "Response"}: ${issue.message}`);
    throw new Error(details.join("; ") || "The structured response is invalid.");
  }
  const ignoredFields = collectIgnoredFields(extracted);
  const diagnostics: ImportDiagnostic[] = ignoredFields.map((path) => ({
    path,
    message: "This extra field was ignored.",
    severity: "warning",
  }));
  const rekeyedIds: SemesterImportResult["rekeyedIds"] = [];
  const usedCourseIds = new Set<string>();
  const usedMeetingIds = new Set<string>();
  const usedEventIds = new Set<string>();
  const courseIdMap = new Map<string, string>();
  const ambiguousCourseIds = new Set<string>();
  const courses: Course[] = parsed.data.courses.map((course, courseIndex) => {
    const requestedId = course.id?.trim() || stableId(`course:${course.code}:${course.title}:${course.section || ""}`);
    const id = uniqueId(requestedId, usedCourseIds, `course:${course.code}:${course.title}:${courseIndex}`);
    if (courseIdMap.has(requestedId)) ambiguousCourseIds.add(requestedId);
    else courseIdMap.set(requestedId, id);
    if (id !== requestedId) {
      rekeyedIds.push({ path: `courses.${courseIndex}.id`, originalId: requestedId, replacementId: id });
    }
    validateSourceReferences(course.sourceReferences, `courses.${courseIndex}.sourceReferences`, sources, diagnostics);
    const importantLinks = course.importantLinks.flatMap((link, linkIndex) => {
      if (isSafeHttpUrl(link.url)) return [link];
      diagnostics.push({
        path: `courses.${courseIndex}.importantLinks.${linkIndex}.url`,
        message: "This link was ignored because it is not an absolute http or https URL.",
        severity: "error",
      });
      return [];
    });
    return {
      id,
      code: course.code.trim(),
      title: course.title.trim(),
      section: course.section?.trim() || undefined,
      color: colors[courseIndex % colors.length],
      instructors: course.instructors,
      meetings: course.meetings.map((meeting, meetingIndex) => {
        const requestedMeetingId = meeting.id?.trim()
          || stableId(`meeting:${id}:${meeting.days.join(",")}:${meeting.startTime || ""}:${meeting.location || ""}`);
        const meetingId = uniqueId(requestedMeetingId, usedMeetingIds, `meeting:${id}:${meetingIndex}`);
        if (meetingId !== requestedMeetingId) {
          rekeyedIds.push({
            path: `courses.${courseIndex}.meetings.${meetingIndex}.id`,
            originalId: requestedMeetingId,
            replacementId: meetingId,
          });
        }
        const sourceMissing = meeting.sourceReferences.length === 0;
        const sourceInvalid = validateSourceReferences(
          meeting.sourceReferences,
          `courses.${courseIndex}.meetings.${meetingIndex}.sourceReferences`,
          sources,
          diagnostics,
        );
        if (sourceMissing) {
          diagnostics.push({
            path: `courses.${courseIndex}.meetings.${meetingIndex}.sourceReferences`,
            message: "Add a source reference before trusting this class meeting.",
            severity: "warning",
          });
        }
        return {
          ...meeting,
          id: meetingId,
          courseId: id,
          startsOn: meeting.startsOn || semester.startDate,
          endsOn: meeting.endsOn || semester.classesEndDate || semester.endDate,
          needsReview: meeting.needsReview || sourceMissing || sourceInvalid,
        };
      }),
      importantLinks,
      gradingCategories: course.gradingCategories,
      policies: course.policies,
      sourceReferences: course.sourceReferences,
    };
  });
  const courseIds = new Set(courses.map((course) => course.id));
  const events: SemesterEvent[] = parsed.data.events.map((input, index) => {
    const event = { ...input };
    const recognized = EVENT_TYPES.includes(event.type.toLowerCase() as (typeof EVENT_TYPES)[number]);
    const type = recognized ? event.type.toLowerCase() as SemesterEvent["type"] : "unknown";
    const mappedCourseId = courseIdMap.get(event.courseId) || event.courseId;
    const requestedId = event.id?.trim()
      || stableId(`event:${mappedCourseId}:${event.title}:${event.startDate}:${event.startTime || event.endTime || ""}`);
    const id = uniqueId(requestedId, usedEventIds, `event:${mappedCourseId}:${event.title}:${event.startDate}:${index}`);
    if (id !== requestedId) {
      rekeyedIds.push({ path: `events.${index}.id`, originalId: requestedId, replacementId: id });
    }
    if (!recognized) {
      diagnostics.push({
        path: `events.${index}.type`,
        message: `Unknown event type "${event.type}" was preserved for review.`,
        severity: "error",
      });
    }
    const ambiguousCourse = ambiguousCourseIds.has(event.courseId);
    if (!courseIds.has(mappedCourseId) || ambiguousCourse) {
      diagnostics.push({
        path: `events.${index}.courseId`,
        message: ambiguousCourse
          ? "This course ID was reused by multiple courses. Confirm the association."
          : "The course association does not match an imported course.",
        severity: "error",
      });
    }
    if (!event.startTime && event.endTime && !event.allDay
      && ["homework", "assignment", "quiz", "lab", "project", "presentation", "milestone"].includes(type)) {
      event.startTime = event.endTime;
      event.endTime = undefined;
      diagnostics.push({
        path: `events.${index}.startTime`,
        message: "A lone due time was interpreted as the deadline time, not a duration.",
        severity: "warning",
      });
    }
    if (event.startTime && event.endTime === event.startTime && !event.endDate) {
      event.endTime = undefined;
      diagnostics.push({
        path: `events.${index}.endTime`,
        message: "An identical end time was removed so the deadline remains an exact-time marker.",
        severity: "warning",
      });
    }
    if (!event.startTime && !event.endTime) event.allDay = true;
    const sourceMissing = event.sourceReferences.length === 0;
    const sourceInvalid = validateSourceReferences(
      event.sourceReferences,
      `events.${index}.sourceReferences`,
      sources,
      diagnostics,
    );
    if (sourceMissing) {
      diagnostics.push({
        path: `events.${index}.sourceReferences`,
        message: "No source evidence was supplied; review this event before approval.",
        severity: "warning",
      });
    }
    return {
      ...event,
      id,
      courseId: mappedCourseId,
      type,
      originalType: recognized ? undefined : input.type,
      title: event.title.trim(),
      importance: event.isExtraCredit ? "extra-credit" : event.importance || "unknown",
      approval: "draft",
      needsReview: event.needsReview
        || !recognized
        || !courseIds.has(mappedCourseId)
        || ambiguousCourse
        || sourceMissing
        || sourceInvalid,
    };
  });
  const model: SemesterCommandCenterBackupV1 = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    semester,
    sources,
    courses,
    events,
    issues: [],
    unresolved: parsed.data.unresolved.map((item) => typeof item === "string" ? item : item.detail),
    calendarPreferences: { mode: "exclude-homework", homeworkCourseIds: [] },
  };
  const validatedModel = semesterCommandCenterBackupV1Schema.safeParse(model);
  if (!validatedModel.success) {
    const details = validatedModel.error.issues.slice(0, 12)
      .map((issue) => `${issue.path.join(".") || "Response"}: ${issue.message}`);
    throw new Error(details.join("; ") || "The normalized semester data is invalid.");
  }
  return {
    model: validatedModel.data as SemesterCommandCenterBackupV1,
    diagnostics,
    ignoredFields,
    rekeyedIds,
    rawJson: JSON.stringify(extracted, null, 2),
  };
}

function validateSourceReferences(
  references: SourceReference[],
  basePath: string,
  sources: SourceSummary[],
  diagnostics: ImportDiagnostic[],
): boolean {
  let invalid = false;
  const byId = new Map(sources.map((source) => [source.id, source]));
  const byFileName = new Map<string, SourceSummary[]>();
  sources.forEach((source) => {
    const key = normalizedFileName(source.fileName);
    byFileName.set(key, [...(byFileName.get(key) || []), source]);
  });

  references.forEach((reference, index) => {
    const path = `${basePath}.${index}`;
    let source: SourceSummary | undefined;
    if (reference.sourceId) {
      source = byId.get(reference.sourceId);
      if (!source) {
        invalid = true;
        diagnostics.push({
          path: `${path}.sourceId`,
          message: "This source ID does not match an uploaded file; review this citation.",
          severity: "error",
        });
        return;
      }
      if (normalizedFileName(reference.fileName) !== normalizedFileName(source.fileName)) {
        invalid = true;
        diagnostics.push({
          path: `${path}.fileName`,
          message: "This filename does not match the cited source ID; review this citation.",
          severity: "error",
        });
      }
    } else {
      const matches = byFileName.get(normalizedFileName(reference.fileName)) || [];
      if (matches.length !== 1) {
        invalid = true;
        diagnostics.push({
          path: `${path}.fileName`,
          message: matches.length
            ? "This filename matches more than one uploaded file; add the source ID and review this citation."
            : "This filename does not match an uploaded file; review this citation.",
          severity: "error",
        });
        return;
      }
      [source] = matches;
    }
    if (reference.page && source.pageCount && reference.page > source.pageCount) {
      invalid = true;
      diagnostics.push({
        path: `${path}.page`,
        message: `Page ${reference.page} is outside the ${source.pageCount}-page source; review this citation.`,
        severity: "error",
      });
    }
  });
  return invalid;
}

function normalizedFileName(value: string): string {
  return value.trim().toLocaleLowerCase("en-US");
}

const allowedKeys = {
  root: new Set(["courses", "events", "unresolved"]),
  course: new Set(["id", "code", "title", "section", "instructors", "meetings", "importantLinks", "gradingCategories", "policies", "sourceReferences"]),
  event: new Set(["id", "courseId", "title", "type", "description", "startDate", "startTime", "endDate", "endTime", "allDay", "location", "recurrence", "reminderDaysBefore", "importance", "gradeWeightPercent", "isExtraCredit", "confidence", "needsReview", "conflictNotes", "sourceReferences"]),
  meeting: new Set(["id", "days", "startTime", "endTime", "location", "startsOn", "endsOn", "needsReview", "sourceReferences"]),
  instructor: new Set(["name", "email", "officeHours"]),
  link: new Set(["label", "url"]),
  grading: new Set(["label", "weight"]),
  reference: new Set(["sourceId", "fileName", "page", "snippet"]),
  unresolved: new Set(["detail"]),
};

function collectIgnoredFields(value: unknown): string[] {
  if (!isRecord(value)) return [];
  const paths: string[] = [];
  collectUnknownKeys(value, allowedKeys.root, "", paths);
  if (Array.isArray(value.courses)) {
    value.courses.forEach((course, courseIndex) => {
      if (!isRecord(course)) return;
      const coursePath = `courses.${courseIndex}`;
      collectUnknownKeys(course, allowedKeys.course, coursePath, paths);
      collectObjectArrayUnknownKeys(course.instructors, allowedKeys.instructor, `${coursePath}.instructors`, paths);
      collectObjectArrayUnknownKeys(course.importantLinks, allowedKeys.link, `${coursePath}.importantLinks`, paths);
      collectObjectArrayUnknownKeys(course.gradingCategories, allowedKeys.grading, `${coursePath}.gradingCategories`, paths);
      collectReferenceUnknownKeys(course.sourceReferences, `${coursePath}.sourceReferences`, paths);
      if (Array.isArray(course.meetings)) {
        course.meetings.forEach((meeting, meetingIndex) => {
          if (!isRecord(meeting)) return;
          const meetingPath = `${coursePath}.meetings.${meetingIndex}`;
          collectUnknownKeys(meeting, allowedKeys.meeting, meetingPath, paths);
          collectReferenceUnknownKeys(meeting.sourceReferences, `${meetingPath}.sourceReferences`, paths);
        });
      }
    });
  }
  if (Array.isArray(value.events)) {
    value.events.forEach((event, eventIndex) => {
      if (!isRecord(event)) return;
      const eventPath = `events.${eventIndex}`;
      collectUnknownKeys(event, allowedKeys.event, eventPath, paths);
      collectReferenceUnknownKeys(event.sourceReferences, `${eventPath}.sourceReferences`, paths);
    });
  }
  if (Array.isArray(value.unresolved)) {
    value.unresolved.forEach((item, index) => {
      if (isRecord(item)) collectUnknownKeys(item, allowedKeys.unresolved, `unresolved.${index}`, paths);
    });
  }
  return paths;
}

function collectObjectArrayUnknownKeys(
  value: unknown,
  allowed: Set<string>,
  basePath: string,
  paths: string[],
): void {
  if (!Array.isArray(value)) return;
  value.forEach((item, index) => {
    if (isRecord(item)) collectUnknownKeys(item, allowed, `${basePath}.${index}`, paths);
  });
}

function collectReferenceUnknownKeys(value: unknown, basePath: string, paths: string[]): void {
  collectObjectArrayUnknownKeys(value, allowedKeys.reference, basePath, paths);
}

function collectUnknownKeys(
  value: Record<string, unknown>,
  allowed: Set<string>,
  basePath: string,
  paths: string[],
): void {
  Object.keys(value).filter((key) => !allowed.has(key)).forEach((key) => {
    paths.push(basePath ? `${basePath}.${key}` : key);
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && Boolean(url.hostname);
  } catch {
    return false;
  }
}

function uniqueId(requested: string, used: Set<string>, seed: string): string {
  if (!used.has(requested)) {
    used.add(requested);
    return requested;
  }
  let suffix = 2;
  let candidate = stableId(`${seed}:collision:${suffix}`);
  while (used.has(candidate)) {
    suffix += 1;
    candidate = stableId(`${seed}:collision:${suffix}`);
  }
  used.add(candidate);
  return candidate;
}

export function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.getUTCFullYear() === Number(match[1])
    && date.getUTCMonth() === Number(match[2]) - 1
    && date.getUTCDate() === Number(match[3]);
}

export function isValidTime(value?: string): boolean {
  return !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
