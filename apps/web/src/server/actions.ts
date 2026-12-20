"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { localDateTimeWithZone } from "@/lib/semester/date-time";
import { parseCourseImportText } from "@/lib/semester/import-text";
import {
  askRequestSchema,
  courseInputSchema,
  eventCreateInputSchema,
  eventInputSchema,
  importedCourseDraftSchema,
  importedCourseDraftRunSchema,
  pasteInputSchema,
} from "@/lib/semester/schemas";
import type { ImportedCourseDraftInput } from "@/lib/semester/schemas";
import type { AcademicEvent, CourseModel } from "@/lib/semester/types";
import {
  addAskRequest,
  addCourse,
  addEvent,
  addCoursesWithEvents,
  addCourseWithEvents,
  clearWorkspacePatch,
  confirmReviewItem,
  ignoreReviewItem,
  findSourceCourse,
  findSourceEvent,
  isWorkspaceStorageError,
  updateCourse,
  updateEvent,
} from "./mock-store";
import { askPreviewStorageEnabled } from "./preview-flags";

function redirectOnStorageError(error: unknown, target: string): never {
  if (isWorkspaceStorageError(error)) {
    redirect(target);
  }
  throw error;
}

function selectedDays(formData: FormData) {
  return ["Mon", "Tue", "Wed", "Thu", "Fri"].filter((day) => formData.get(day) === "on");
}

function slug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function uniqueId(prefix: string) {
  return `${slug(prefix) || "item"}-${randomUUID().slice(0, 8)}`;
}

function safeSourceName(value: string) {
  return value.replace(/[^\w .()_-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "local file";
}

function returnTarget(formData: FormData) {
  return formData.get("returnTo") === "schedule" ? "/schedule" : "/review-board";
}

const importColors = ["#5b6f95", "#24746b", "#c37a22", "#6d5a8d", "#8a5a44", "#3f7d85"];

function sourceLabelForImport(sourceName: string, sourceType: "file" | "paste" | "sample") {
  if (sourceType === "sample") return "Sample syllabus extraction";
  if (sourceType === "paste") return "Pasted syllabus extraction";
  return `Syllabus file import: ${sourceName}`;
}

function courseAndEventsFromDraft({
  draft,
  sourceName,
  sourceType,
  color,
}: {
  draft: ImportedCourseDraftInput;
  sourceName: string;
  sourceType: "file" | "paste" | "sample";
  color: string;
}) {
  const id = uniqueId(draft.code || draft.title || "imported-course");
  const meeting = draft.meeting;
  const course: CourseModel = {
    id,
    code: draft.code,
    title: draft.title,
    section: draft.section,
    credits: draft.credits,
    instructor: draft.instructor,
    color,
    sourceLabel: sourceLabelForImport(sourceName, sourceType),
    sourceKind: sourceType,
    confidence: draft.confidence,
    extractedAt: new Date().toISOString(),
    reviewState: "draft",
    meetings: meeting
      ? [
          {
            id: `meet-${id}`,
            courseId: id,
            days: meeting.days,
            startTime: meeting.startTime,
            endTime: meeting.endTime,
            location: meeting.location,
            startsOn: "2026-08-19",
            endsOn: "2026-12-04",
            reviewState: "needs_review",
          },
        ]
      : [],
    grading: draft.grading,
    materials: draft.materials,
    policies: [...draft.policies, ...draft.warnings],
  };
  const events: AcademicEvent[] = draft.events.map((event, index) => ({
    ...event,
    reviewState: "needs_review",
    id: `event-${id}-${index + 1}`,
    courseId: id,
  }));

  return { course, events };
}

export async function addManualCourseAction(formData: FormData) {
  const parsed = courseInputSchema.safeParse({
    code: formData.get("code"),
    title: formData.get("title"),
    section: formData.get("section"),
    credits: formData.get("credits"),
    instructor: formData.get("instructor"),
    days: selectedDays(formData),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    location: formData.get("location"),
    sourceLabel: "Manual entry",
  });

  if (!parsed.success) {
    redirect("/courses/intake?error=manual");
  }

  const input = parsed.data;
  const id = uniqueId(input.code);
  const hasMeeting = input.days.length > 0 && input.startTime && input.endTime;
  const course: CourseModel = {
    id,
    code: input.code.toUpperCase(),
    title: input.title,
    section: input.section,
    credits: input.credits,
    instructor: input.instructor,
    color: "#24746b",
    sourceLabel: input.sourceLabel,
    sourceKind: "manual",
    confidence: "high",
    reviewState: "needs_review",
    meetings: hasMeeting
      ? [
          {
            id: `meet-${id}`,
            courseId: id,
            days: input.days,
            startTime: input.startTime || "",
            endTime: input.endTime || "",
            location: input.location,
            startsOn: "2026-08-19",
            endsOn: "2026-12-04",
            reviewState: "needs_review",
          },
        ]
      : [],
    grading: [],
    materials: [],
    policies: [],
  };

  try {
    await addCourse(course);
  } catch (error) {
    redirectOnStorageError(error, "/courses/intake?error=storage");
  }
  revalidatePath("/");
  revalidatePath("/courses/intake");
  redirect("/review-board");
}

export async function addPastedCourseAction(formData: FormData) {
  const parsed = pasteInputSchema.safeParse({
    pastedText: formData.get("pastedText"),
  });

  if (!parsed.success) {
    redirect("/courses/intake?error=paste");
  }

  const draft = parseCourseImportText(parsed.data.pastedText);
  const id = uniqueId(draft.code || draft.title || "pasted-course");
  const meeting = draft.meeting;
  const course: CourseModel = {
    id,
    code: draft.code,
    title: draft.title,
    section: draft.section,
    credits: draft.credits,
    instructor: draft.instructor,
    color: "#5b6f95",
    sourceLabel: "Paste-assisted draft",
    sourceKind: "paste",
    confidence: draft.confidence,
    extractedAt: new Date().toISOString(),
    reviewState: "draft",
    meetings: meeting
      ? [
          {
            id: `meet-${id}`,
            courseId: id,
            days: meeting.days,
            startTime: meeting.startTime,
            endTime: meeting.endTime,
            location: meeting.location,
            startsOn: "2026-08-19",
            endsOn: "2026-12-04",
            reviewState: "needs_review",
          },
        ]
      : [],
    grading: draft.grading,
    materials: draft.materials,
    policies: [...draft.policies, ...draft.warnings, "Raw pasted text is not stored after draft extraction."],
  };
  const events: AcademicEvent[] = draft.events.map((event, index) => ({
    ...event,
    reviewState: "needs_review",
    id: `event-${id}-${index + 1}`,
    courseId: id,
  }));

  try {
    await addCourseWithEvents(course, events);
  } catch (error) {
    redirectOnStorageError(error, "/courses/intake?error=storage");
  }

  revalidatePath("/");
  revalidatePath("/courses/intake");
  redirect("/review-board");
}

export async function importCourseDraftAction(formData: FormData) {
  const sourceName = safeSourceName(String(formData.get("sourceName") ?? "local file"));
  const draftPayload = String(formData.get("draft") ?? "");
  let draftJson: unknown;

  if (draftPayload.length > 20_000) {
    redirect("/courses/intake?error=import");
  }

  try {
    draftJson = JSON.parse(draftPayload);
  } catch {
    redirect("/courses/intake?error=import");
  }

  const parsed = importedCourseDraftSchema.safeParse(draftJson);

  if (!parsed.success) {
    redirect("/courses/intake?error=import");
  }

  const sourceType = sourceName === "sample-syllabus.txt" ? "sample" : "file";
  const { course, events } = courseAndEventsFromDraft({
    draft: parsed.data,
    sourceName,
    sourceType,
    color: importColors[0],
  });

  try {
    await addCourseWithEvents(course, events);
  } catch (error) {
    redirectOnStorageError(error, "/courses/intake?error=storage");
  }
  revalidatePath("/");
  revalidatePath("/courses/intake");
  revalidatePath("/review-board");
  revalidatePath("/exports");
  redirect("/review-board?imported=local-file");
}

export async function importCourseDraftsAction(formData: FormData) {
  const payload = String(formData.get("drafts") ?? "");
  let rawDrafts: unknown;

  if (payload.length > 80_000) {
    redirect("/courses/intake?error=import");
  }

  try {
    rawDrafts = JSON.parse(payload);
  } catch {
    redirect("/courses/intake?error=import");
  }

  const parsed = importedCourseDraftRunSchema.safeParse(rawDrafts);

  if (!parsed.success) {
    redirect("/courses/intake?error=import");
  }

  const extracted = parsed.data.map((item, index) =>
    courseAndEventsFromDraft({
      draft: item.draft,
      sourceName: safeSourceName(item.sourceName),
      sourceType: item.sourceType,
      color: importColors[index % importColors.length],
    }),
  );

  try {
    await addCoursesWithEvents(
      extracted.map((item) => item.course),
      extracted.flatMap((item) => item.events),
    );
  } catch (error) {
    redirectOnStorageError(error, "/courses/intake?error=storage");
  }

  revalidatePath("/");
  revalidatePath("/courses/intake");
  revalidatePath("/review-board");
  revalidatePath("/exports");
  revalidatePath("/schedule");
  redirect(`/review-board?imported=${parsed.data.length > 1 ? "syllabi" : "local-file"}`);
}

export async function addManualEventAction(formData: FormData) {
  const parsed = eventCreateInputSchema.safeParse({
    courseId: formData.get("courseId"),
    kind: formData.get("kind"),
    title: formData.get("title"),
    date: formData.get("date"),
    time: formData.get("time"),
    location: formData.get("location"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    redirect("/schedule?error=date");
  }

  const input = parsed.data;
  const course = await findSourceCourse(input.courseId);

  if (!course) {
    redirect("/schedule?error=date");
  }

  const event: AcademicEvent = {
    id: uniqueId(`${input.courseId}-${input.kind}`),
    courseId: input.courseId,
    kind: input.kind,
    title: input.title,
    startsAt: localDateTimeWithZone(input.date, input.time),
    location: input.location,
    notes: input.notes,
    reviewState: "needs_review",
  };

  try {
    await addEvent(event);
  } catch (error) {
    redirectOnStorageError(error, "/schedule?error=storage");
  }

  revalidatePath("/");
  revalidatePath("/schedule");
  revalidatePath("/review-board");
  revalidatePath("/exports");
  redirect("/review-board?added=date");
}

export async function updateCourseAction(formData: FormData) {
  const courseId = String(formData.get("courseId") ?? "");
  const existing = await findSourceCourse(courseId);
  const target = returnTarget(formData);

  if (!existing) {
    redirect(`${target}?error=course`);
  }

  const parsed = courseInputSchema.safeParse({
    code: formData.get("code"),
    title: formData.get("title"),
    section: formData.get("section"),
    credits: formData.get("credits"),
    instructor: formData.get("instructor"),
    days: selectedDays(formData),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    location: formData.get("location"),
    sourceLabel: existing.sourceLabel,
  });

  if (!parsed.success) {
    redirect(`/courses/${courseId}/edit?error=validation${target === "/schedule" ? "&returnTo=schedule" : ""}`);
  }

  const input = parsed.data;
  const intent = formData.get("intent") === "confirmed" ? "confirmed" : "needs_review";
  const hasMeeting = input.days.length > 0 && input.startTime && input.endTime;
  const firstMeeting = existing.meetings[0];
  const meetingId = firstMeeting?.id ?? `meet-${courseId}`;
  const remainingMeetings = existing.meetings.slice(1);
  const meetings: CourseModel["meetings"] = hasMeeting
    ? [
        {
          id: meetingId,
          courseId,
          days: input.days,
          startTime: input.startTime || "",
          endTime: input.endTime || "",
          location: input.location,
          startsOn: firstMeeting?.startsOn ?? "2026-08-19",
          endsOn: firstMeeting?.endsOn ?? "2026-12-04",
          reviewState: intent,
        },
        ...remainingMeetings,
      ]
    : remainingMeetings;

  try {
    await updateCourse(courseId, {
      ...existing,
      code: input.code.toUpperCase(),
      title: input.title,
      section: input.section,
      credits: input.credits,
      instructor: input.instructor,
      meetings,
      reviewState: intent,
    });
  } catch (error) {
    redirectOnStorageError(
      error,
      `/courses/${courseId}/edit?error=storage${target === "/schedule" ? "&returnTo=schedule" : ""}`,
    );
  }

  revalidatePath("/");
  revalidatePath("/courses/intake");
  revalidatePath(`/courses/${courseId}/edit`);
  revalidatePath("/review-board");
  revalidatePath("/exports");
  revalidatePath("/schedule");
  redirect(target);
}

export async function updateEventAction(formData: FormData) {
  const target = returnTarget(formData);
  const parsed = eventInputSchema.safeParse({
    eventId: formData.get("eventId"),
    kind: formData.get("kind"),
    title: formData.get("title"),
    date: formData.get("date"),
    time: formData.get("time"),
    location: formData.get("location"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    const eventId = String(formData.get("eventId") ?? "");
    redirect(`/events/${eventId}/edit?error=validation${target === "/schedule" ? "&returnTo=schedule" : ""}`);
  }

  const input = parsed.data;
  const existing = await findSourceEvent(input.eventId);

  if (!existing) {
    redirect(`${target}?error=event`);
  }

  try {
    await updateEvent(input.eventId, {
      ...existing,
      kind: input.kind,
      title: input.title,
      startsAt: localDateTimeWithZone(input.date, input.time),
      endsAt: undefined,
      location: input.location,
      notes: input.notes,
      reviewState: "confirmed",
    });
  } catch (error) {
    redirectOnStorageError(
      error,
      `/events/${input.eventId}/edit?error=storage${target === "/schedule" ? "&returnTo=schedule" : ""}`,
    );
  }

  revalidatePath("/");
  revalidatePath(`/events/${input.eventId}/edit`);
  revalidatePath("/review-board");
  revalidatePath("/exports");
  revalidatePath("/schedule");
  redirect(target);
}

export async function confirmReviewItemAction(formData: FormData) {
  const reviewId = String(formData.get("reviewId") ?? "");
  try {
    await confirmReviewItem(reviewId);
  } catch (error) {
    redirectOnStorageError(error, "/review-board?error=storage");
  }
  revalidatePath("/");
  revalidatePath("/review-board");
  revalidatePath("/exports");
}

export async function ignoreReviewItemAction(formData: FormData) {
  const reviewId = String(formData.get("reviewId") ?? "");
  try {
    await ignoreReviewItem(reviewId);
  } catch (error) {
    redirectOnStorageError(error, "/review-board?error=storage");
  }
  revalidatePath("/");
  revalidatePath("/review-board");
  revalidatePath("/exports");
}

export async function submitAskFosAction(formData: FormData) {
  const parsed = askRequestSchema.safeParse({
    topic: formData.get("topic"),
    studentStatus: formData.get("studentStatus"),
    majorOrInterest: formData.get("majorOrInterest"),
    courseCode: formData.get("courseCode"),
    question: formData.get("question"),
    contactName: "Preview visitor",
    contactEmail: "preview@example.org",
    permissionToContact: false,
  });

  if (!parsed.success) {
    redirect("/ask");
  }

  if (askPreviewStorageEnabled()) {
    addAskRequest({
      ...parsed.data,
      id: uniqueId("ask"),
      status: "new",
      createdAt: new Date().toISOString(),
    });
  }

  revalidatePath("/schools/clemson");
  redirect("/ask");
}

export async function clearGuestWorkspaceAction() {
  await clearWorkspacePatch();
  revalidatePath("/");
  revalidatePath("/review-board");
  revalidatePath("/exports");
  redirect("/privacy?cleared=true");
}
