import "server-only";

import { cookies } from "next/headers";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { demoAskRequests, demoSemester } from "@/lib/semester/fixtures";
import { buildSemesterModel } from "@/lib/semester/model";
import type {
  AcademicEvent,
  AskRequest,
  CourseModel,
  ReviewDecision,
  ReviewItem,
  SemesterModel,
} from "@/lib/semester/types";

const store = globalThis as typeof globalThis & {
  __fosAskRequests?: AskRequest[];
  __fosPreviewSigningSecret?: string;
};

const workspacePatchCookie = "fos_workspace_patch_v1";
const workspacePatchChunksCookie = `${workspacePatchCookie}_chunks`;
const maxCookieValueLength = 3900;
const maxCookieChunkLength = 3600;
const maxCookieChunks = 8;
const previewPatchMaxAgeSeconds = 60 * 60 * 24 * 7;

export class WorkspaceStorageError extends Error {
  constructor() {
    super("Guest preview storage is full. Clear preview data or reduce draft content before saving.");
    this.name = "WorkspaceStorageError";
  }
}

export function isWorkspaceStorageError(error: unknown): error is WorkspaceStorageError {
  return error instanceof WorkspaceStorageError;
}

const reviewStateSchema = z.enum(["draft", "needs_review", "confirmed", "ignored"]);
const reviewDecisionSchema = z.enum(["confirmed", "ignored"]);
const academicKindSchema = z.enum(["class", "exam", "final", "assignment", "project", "prep"]);
const sourceKindSchema = z.enum(["manual", "paste", "file", "sample"]);
const confidenceSchema = z.enum(["high", "medium", "low"]);

const meetingSchema = z
  .object({
    id: z.string().trim().min(1).max(120),
    courseId: z.string().trim().min(1).max(120),
    days: z.array(z.string().trim().max(12)).max(5),
    startTime: z.string().trim().max(8),
    endTime: z.string().trim().max(8),
    location: z.string().trim().max(90),
    startsOn: z.string().trim().max(16),
    endsOn: z.string().trim().max(16),
    reviewState: reviewStateSchema,
  })
  .strict();

const courseSchema = z
  .object({
    id: z.string().trim().min(1).max(120),
    code: z.string().trim().max(18),
    title: z.string().trim().max(140),
    section: z.string().trim().max(24).optional(),
    credits: z.number().min(0).max(8),
    instructor: z.string().trim().max(90),
    color: z.string().trim().max(24),
    sourceLabel: z.string().trim().max(120),
    sourceKind: sourceKindSchema.optional(),
    confidence: confidenceSchema.optional(),
    extractedAt: z.string().trim().max(40).optional(),
    reviewState: reviewStateSchema,
    meetings: z.array(meetingSchema).max(8),
    grading: z.array(z.object({ label: z.string().trim().max(40), weight: z.number().min(0).max(100) })).max(8),
    materials: z.array(z.string().trim().max(120)).max(12),
    policies: z.array(z.string().trim().max(180)).max(16),
  })
  .strict();

const eventSchema = z
  .object({
    id: z.string().trim().min(1).max(120),
    courseId: z.string().trim().min(1).max(120),
    kind: academicKindSchema,
    title: z.string().trim().min(1).max(120),
    startsAt: z.string().trim().max(40),
    endsAt: z.string().trim().max(40).optional(),
    location: z.string().trim().max(120).optional(),
    notes: z.string().trim().max(240).optional(),
    reviewState: reviewStateSchema,
  })
  .strict();

const patchSchema = z
  .object({
    addedCourses: z.array(courseSchema).max(12).optional(),
    addedEvents: z.array(eventSchema).max(48).optional(),
    courseOverrides: z.array(courseSchema).max(12).optional(),
    eventOverrides: z.array(eventSchema).max(48).optional(),
    reviewDecisions: z.record(z.string().trim().max(160), reviewDecisionSchema).optional(),
  })
  .strict();

type WorkspacePatch = {
  addedCourses?: CourseModel[];
  addedEvents?: AcademicEvent[];
  courseOverrides?: CourseModel[];
  eventOverrides?: AcademicEvent[];
  reviewDecisions?: Record<string, ReviewDecision>;
};

function emptyPatch(): WorkspacePatch {
  return {
    addedCourses: [],
    addedEvents: [],
    courseOverrides: [],
    eventOverrides: [],
    reviewDecisions: {},
  };
}

function previewSigningSecret() {
  if (process.env.FOS_PREVIEW_SIGNING_SECRET) {
    return process.env.FOS_PREVIEW_SIGNING_SECRET;
  }

  store.__fosPreviewSigningSecret ??= randomBytes(32).toString("hex");
  return store.__fosPreviewSigningSecret;
}

function signPayload(payload: string) {
  return createHmac("sha256", previewSigningSecret()).update(payload).digest("hex");
}

function hasValidSignature(payload: string, signature: string) {
  const expected = signPayload(payload);
  const expectedBuffer = Buffer.from(expected, "hex");
  const actualBuffer = Buffer.from(signature, "hex");
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

function encodePayload(patch: WorkspacePatch) {
  return Buffer.from(JSON.stringify(patch), "utf8").toString("base64url");
}

function decodePayload(payload: string) {
  return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
}

function chunkCookieName(index: number) {
  return `${workspacePatchCookie}_${index}`;
}

function parseSignedPatch(raw: string) {
  const [payload, signature] = raw.split(".");
  if (!payload || !signature || !hasValidSignature(payload, signature)) return undefined;

  const parsed = patchSchema.safeParse(decodePayload(payload));
  if (!parsed.success) return undefined;
  return { ...emptyPatch(), ...parsed.data };
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: previewPatchMaxAgeSeconds,
  };
}

async function readPatch(): Promise<WorkspacePatch> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(workspacePatchCookie)?.value;
    if (raw) {
      return parseSignedPatch(raw) ?? emptyPatch();
    }

    const chunkCount = Number(cookieStore.get(workspacePatchChunksCookie)?.value ?? "0");
    if (!Number.isInteger(chunkCount) || chunkCount <= 0 || chunkCount > maxCookieChunks) return emptyPatch();

    const chunks = Array.from({ length: chunkCount }, (_, index) => cookieStore.get(chunkCookieName(index))?.value);
    if (chunks.some((chunk) => !chunk)) return emptyPatch();

    return parseSignedPatch(chunks.join("")) ?? emptyPatch();
  } catch {
    return emptyPatch();
  }
}

async function writePatch(patch: WorkspacePatch) {
  const parsed = patchSchema.safeParse(patch);
  if (!parsed.success) {
    throw new WorkspaceStorageError();
  }

  const payload = encodePayload(patch);
  const value = `${payload}.${signPayload(payload)}`;
  const chunks = value.match(new RegExp(`.{1,${maxCookieChunkLength}}`, "g")) ?? [];
  if (chunks.length > maxCookieChunks) {
    throw new WorkspaceStorageError();
  }

  const cookieStore = await cookies();
  if (value.length <= maxCookieValueLength) {
    cookieStore.set(workspacePatchCookie, value, cookieOptions());
    cookieStore.set(workspacePatchChunksCookie, "", { ...cookieOptions(), maxAge: 0 });
    for (let index = 0; index < maxCookieChunks; index += 1) {
      cookieStore.set(chunkCookieName(index), "", { ...cookieOptions(), maxAge: 0 });
    }
    return;
  }

  cookieStore.set(workspacePatchCookie, "", { ...cookieOptions(), maxAge: 0 });
  cookieStore.set(workspacePatchChunksCookie, String(chunks.length), cookieOptions());
  chunks.forEach((chunk, index) => {
    cookieStore.set(chunkCookieName(index), chunk, cookieOptions());
  });
  for (let index = chunks.length; index < maxCookieChunks; index += 1) {
    cookieStore.set(chunkCookieName(index), "", { ...cookieOptions(), maxAge: 0 });
  }
}

async function currentSource() {
  const source = structuredClone(demoSemester);
  const patch = await readPatch();
  const courseOverrides = new Map((patch.courseOverrides ?? []).map((course) => [course.id, course]));
  const eventOverrides = new Map((patch.eventOverrides ?? []).map((event) => [event.id, event]));

  source.courses = [
    ...(patch.addedCourses ?? []),
    ...source.courses.map((course) => courseOverrides.get(course.id) ?? course),
  ];
  source.events = [
    ...(patch.addedEvents ?? []),
    ...source.events.map((event) => eventOverrides.get(event.id) ?? event),
  ];
  source.workspace.reviewDecisions = patch.reviewDecisions ?? {};

  if (!store.__fosAskRequests) {
    store.__fosAskRequests = structuredClone(demoAskRequests);
  }
  return source;
}

async function saveSource(model: SemesterModel) {
  const demoCourseIds = new Set(demoSemester.courses.map((course) => course.id));
  const demoEventIds = new Set(demoSemester.events.map((event) => event.id));
  const demoCourses = new Map(demoSemester.courses.map((course) => [course.id, JSON.stringify(course)]));
  const demoEvents = new Map(demoSemester.events.map((event) => [event.id, JSON.stringify(event)]));
  const patch: WorkspacePatch = {
    addedCourses: model.courses.filter((course) => !demoCourseIds.has(course.id)),
    addedEvents: model.events.filter((event) => !demoEventIds.has(event.id)),
    courseOverrides: model.courses.filter(
      (course) => demoCourseIds.has(course.id) && JSON.stringify(course) !== demoCourses.get(course.id),
    ),
    eventOverrides: model.events.filter(
      (event) => demoEventIds.has(event.id) && JSON.stringify(event) !== demoEvents.get(event.id),
    ),
    reviewDecisions: model.workspace.reviewDecisions ?? {},
  };
  await writePatch(patch);
}

function clearReviewDecisions(
  source: SemesterModel,
  shouldClear: (reviewItem: ReviewItem) => boolean,
) {
  const decisions = { ...(source.workspace.reviewDecisions ?? {}) };
  for (const item of buildSemesterModel(source).reviewItems) {
    if (shouldClear(item)) {
      delete decisions[item.id];
    }
  }
  source.workspace.reviewDecisions = decisions;
}

function setReviewDecision(model: SemesterModel, reviewId: string, decision: ReviewDecision) {
  model.workspace.reviewDecisions = {
    ...(model.workspace.reviewDecisions ?? {}),
    [reviewId]: decision,
  };
}

export async function loadSemesterModel() {
  return buildSemesterModel(await currentSource());
}

export async function findSourceCourse(courseId: string) {
  return (await currentSource()).courses.find((course) => course.id === courseId);
}

export async function findSourceEvent(eventId: string) {
  return (await currentSource()).events.find((event) => event.id === eventId);
}

export async function addCourse(course: CourseModel) {
  const source = await currentSource();
  source.courses = [course, ...source.courses];
  source.workspace.updatedAt = new Date().toISOString();
  await saveSource(source);
}

export async function addCourseWithEvents(course: CourseModel, events: AcademicEvent[]) {
  const source = await currentSource();
  source.courses = [course, ...source.courses];
  source.events = [...events, ...source.events];
  source.workspace.updatedAt = new Date().toISOString();
  await saveSource(source);
}

export async function addCoursesWithEvents(courses: CourseModel[], events: AcademicEvent[]) {
  const source = await currentSource();
  source.courses = [...courses, ...source.courses];
  source.events = [...events, ...source.events];
  source.workspace.updatedAt = new Date().toISOString();
  await saveSource(source);
}

export async function addEvent(event: AcademicEvent) {
  const source = await currentSource();
  source.events = [event, ...source.events];
  source.workspace.updatedAt = new Date().toISOString();
  await saveSource(source);
}

export async function updateCourse(courseId: string, update: CourseModel) {
  const source = await currentSource();
  clearReviewDecisions(
    source,
    (item) => item.courseId === courseId && (item.targetType === "course" || item.targetType === "meeting"),
  );
  source.courses = source.courses.map((course) => (course.id === courseId ? update : course));
  source.workspace.updatedAt = new Date().toISOString();
  await saveSource(source);
}

export async function updateEvent(eventId: string, update: AcademicEvent) {
  const source = await currentSource();
  clearReviewDecisions(source, (item) => item.targetType === "event" && item.targetId === eventId);
  source.events = source.events.map((event) => (event.id === eventId ? update : event));
  source.workspace.updatedAt = new Date().toISOString();
  await saveSource(source);
}

export async function confirmReviewItem(reviewId: string) {
  const source = await currentSource();
  const model = buildSemesterModel(source);
  const item = model.reviewItems.find((reviewItem) => reviewItem.id === reviewId);

  if (!item) return;
  if (
    item.severity === "blocking" &&
    (item.field === "code" || item.field === "title" || (item.field === "meeting" && item.targetType === "course"))
  ) {
    return;
  }

  if (item.targetType === "course" && item.targetId) {
    const course = source.courses.find((entry) => entry.id === item.targetId);
    if (course && item.field === "course") {
      course.reviewState = "confirmed";
    }
  }

  if (item.targetType === "meeting" && item.courseId && item.targetId) {
    const course = source.courses.find((entry) => entry.id === item.courseId);
    if (course) {
      course.meetings = course.meetings.map((meeting) => ({
        ...meeting,
        reviewState: meeting.id === item.targetId ? "confirmed" : meeting.reviewState,
      }));
    }
  }

  if (item.targetType === "event" && item.targetId) {
    source.events = source.events.map((event) =>
      event.id === item.targetId ? { ...event, reviewState: "confirmed" } : event,
    );
  }

  setReviewDecision(source, reviewId, "confirmed");
  source.workspace.updatedAt = new Date().toISOString();
  await saveSource(source);
}

export async function ignoreReviewItem(reviewId: string) {
  const source = await currentSource();
  const model = buildSemesterModel(source);
  const item = model.reviewItems.find((reviewItem: ReviewItem) => reviewItem.id === reviewId);

  if (!item) return;
  if (item.severity === "blocking" && item.targetType !== "event") return;

  setReviewDecision(source, reviewId, "ignored");

  if (item.targetType === "meeting" && item.courseId && item.targetId) {
    const course = source.courses.find((entry) => entry.id === item.courseId);
    if (course) {
      course.meetings = course.meetings.map((meeting) =>
        meeting.id === item.targetId ? { ...meeting, reviewState: "ignored" } : meeting,
      );
    }
  }

  if (item.targetType === "event" && item.targetId) {
    source.events = source.events.map((event) =>
      event.id === item.targetId ? { ...event, reviewState: "ignored" } : event,
    );
  }

  source.workspace.updatedAt = new Date().toISOString();
  await saveSource(source);
}

export function addAskRequest(request: AskRequest) {
  if (!store.__fosAskRequests) {
    store.__fosAskRequests = structuredClone(demoAskRequests);
  }
  store.__fosAskRequests = [request, ...store.__fosAskRequests];
}

export function listAskRequests() {
  if (!store.__fosAskRequests) {
    store.__fosAskRequests = structuredClone(demoAskRequests);
  }
  return store.__fosAskRequests;
}

export async function clearWorkspacePatch() {
  const cookieStore = await cookies();
  cookieStore.set(workspacePatchCookie, "", { ...cookieOptions(), maxAge: 0 });
  cookieStore.set(workspacePatchChunksCookie, "", { ...cookieOptions(), maxAge: 0 });
  for (let index = 0; index < maxCookieChunks; index += 1) {
    cookieStore.set(chunkCookieName(index), "", { ...cookieOptions(), maxAge: 0 });
  }
}
