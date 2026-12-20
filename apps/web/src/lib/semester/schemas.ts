import { z } from "zod";
import { isIsoDateOnly, isIsoDateTimeRange, isIsoDateTimeWithOffset } from "./date-time";
import { isStartBeforeEnd } from "./validation";

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

export const courseInputSchema = z.object({
  code: z.string().trim().min(2, "Course code is required").max(18),
  title: z.string().trim().min(2, "Course title is required").max(120),
  section: z.string().trim().max(24).optional(),
  credits: z.coerce.number().min(0).max(8),
  instructor: z.string().trim().max(90).default(""),
  days: z.array(z.string()).default([]),
  startTime: z.string().regex(timePattern, "Use HH:MM time").optional().or(z.literal("")),
  endTime: z.string().regex(timePattern, "Use HH:MM time").optional().or(z.literal("")),
  location: z.string().trim().max(90).default(""),
  sourceLabel: z.string().trim().max(80).default("Manual entry"),
}).superRefine((value, context) => {
  const hasAnyMeetingInput =
    value.days.length > 0 || Boolean(value.startTime) || Boolean(value.endTime) || Boolean(value.location);

  if (!hasAnyMeetingInput) return;

  if (value.days.length === 0) {
    context.addIssue({ code: "custom", path: ["days"], message: "Choose at least one meeting day." });
  }
  if (!value.startTime || !value.endTime) {
    context.addIssue({ code: "custom", path: ["startTime"], message: "Add both start and end times." });
    return;
  }
  if (!isStartBeforeEnd(value.startTime, value.endTime)) {
    context.addIssue({ code: "custom", path: ["endTime"], message: "End time must be after start time." });
  }
});

export const pasteInputSchema = z.object({
  pastedText: z.string().trim().min(12, "Paste course text to draft fields").max(4000),
});

export const importedEventDraftSchema = z
  .object({
    kind: z.enum(["class", "exam", "final", "assignment", "project", "prep"]),
    title: z.string().trim().min(2).max(120),
    startsAt: z.string().trim().max(40).refine(isIsoDateTimeWithOffset, "Use a real ISO date-time with timezone offset"),
    endsAt: z
      .string()
      .trim()
      .max(40)
      .refine((value) => !value || isIsoDateTimeWithOffset(value), "Use a real ISO date-time with timezone offset")
      .optional(),
    location: z.string().trim().max(120).optional(),
    notes: z.string().trim().max(240).optional(),
    reviewState: z.enum(["draft", "needs_review"]),
  })
  .refine(isIsoDateTimeRange, {
    path: ["endsAt"],
    message: "End date-time must be after start date-time.",
  });

export const importedCourseDraftSchema = z.object({
  code: z.string().trim().max(18),
  title: z.string().trim().min(2).max(140),
  section: z.string().trim().max(24).optional(),
  credits: z.coerce.number().min(0).max(8),
  instructor: z.string().trim().max(90),
  confidence: z.enum(["high", "medium", "low"]).default("medium"),
  meeting: z
    .object({
      days: z.array(z.enum(["Mon", "Tue", "Wed", "Thu", "Fri"])).max(5),
      startTime: z.string().trim().regex(timePattern),
      endTime: z.string().trim().regex(timePattern),
      location: z.string().trim().max(90),
    })
    .superRefine((value, context) => {
      if (value.days.length === 0) {
        context.addIssue({ code: "custom", path: ["days"], message: "Meeting days are required." });
      }
      if (!isStartBeforeEnd(value.startTime, value.endTime)) {
        context.addIssue({ code: "custom", path: ["endTime"], message: "End time must be after start time." });
      }
    })
    .optional(),
  grading: z.array(z.object({ label: z.string().trim().max(40), weight: z.number().min(0).max(100) })).max(8),
  materials: z.array(z.string().trim().max(120)).max(12),
  policies: z.array(z.string().trim().max(180)).max(12),
  events: z.array(importedEventDraftSchema).max(12),
  warnings: z.array(z.string().trim().max(160)).max(12),
});

export const importedCourseDraftRunSchema = z.array(
  z.object({
    sourceName: z.string().trim().min(1).max(120),
    sourceType: z.enum(["file", "paste", "sample"]),
    draft: importedCourseDraftSchema,
  }),
).min(1).max(10);

export const eventInputSchema = z.object({
  eventId: z.string().trim().min(2).max(120),
  kind: z.enum(["exam", "final", "assignment", "project", "prep"]),
  title: z.string().trim().min(2).max(120),
  date: z.string().trim().refine(isIsoDateOnly, "Use a real YYYY-MM-DD date."),
  time: z.string().trim().regex(timePattern),
  location: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(240).optional(),
});

export const eventCreateInputSchema = eventInputSchema.omit({ eventId: true }).extend({
  courseId: z.string().trim().min(2).max(120),
});

export const askRequestSchema = z.object({
  topic: z.string().trim().min(2).max(80),
  studentStatus: z.string().trim().min(2).max(80),
  majorOrInterest: z.string().trim().min(2).max(100),
  courseCode: z.string().trim().max(24).optional(),
  question: z.string().trim().min(12).max(1200),
  contactName: z.string().trim().min(2).max(100),
  contactEmail: z.string().trim().email().max(160),
  permissionToContact: z.coerce.boolean(),
});

export type CourseInput = z.infer<typeof courseInputSchema>;
export type PasteInput = z.infer<typeof pasteInputSchema>;
export type ImportedCourseDraftInput = z.infer<typeof importedCourseDraftSchema>;
export type ImportedCourseDraftRunInput = z.infer<typeof importedCourseDraftRunSchema>;
export type EventInput = z.infer<typeof eventInputSchema>;
export type EventCreateInput = z.infer<typeof eventCreateInputSchema>;
export type AskRequestInput = z.infer<typeof askRequestSchema>;
