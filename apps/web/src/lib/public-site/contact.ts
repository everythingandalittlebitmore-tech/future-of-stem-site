import { z } from "zod";
import { getChapter, isChapterId } from "@/lib/public-site/chapters";

const contactResponseSchema = z.discriminatedUnion("ok", [
  z.object({
    ok: z.literal(true),
    mode: z.enum(["sent", "ignored"]),
  }).strict(),
  z.object({
    ok: z.literal(false),
    mode: z.enum(["invalid", "too_large", "rate_limited", "unavailable", "send_failed"]),
    error: z.string(),
    retryAfterSeconds: z.number().int().positive().optional(),
    deliveryUnconfirmed: z.boolean().optional(),
  }).strict(),
]);

export type ContactResponse = z.infer<typeof contactResponseSchema>;
export type ContactFailureMode = Extract<ContactResponse, { ok: false }>["mode"];

export type ContactFailureRecovery = {
  mode: ContactFailureMode | "unknown";
  state: "needs_setup" | "failed";
  message: string;
};

export function contactFailureRecovery(
  value: unknown,
  fallbackInstruction: string,
): ContactFailureRecovery {
  const parsed = contactResponseSchema.safeParse(value);
  if (!parsed.success || parsed.data.ok) {
    return {
      mode: "unknown",
      state: "failed",
      message: `We could not confirm whether the request was sent. ${fallbackInstruction}`,
    };
  }

  const response = parsed.data;
  switch (response.mode) {
    case "invalid":
      return {
        mode: response.mode,
        state: "failed",
        message: "Check the highlighted fields and try again. Your request was not sent.",
      };
    case "too_large":
      return {
        mode: response.mode,
        state: "failed",
        message: "This request is too large to send. Shorten the message, then try again.",
      };
    case "rate_limited": {
      const wait = formatRetryWait(response.retryAfterSeconds);
      return {
        mode: response.mode,
        state: "failed",
        message: `Too many requests came from this connection. Wait ${wait}, then try again. Your request was not sent.`,
      };
    }
    case "unavailable":
      return {
        mode: response.mode,
        state: "needs_setup",
        message: `Direct sending is unavailable right now. ${fallbackInstruction}`,
      };
    case "send_failed":
      return {
        mode: response.mode,
        state: "failed",
        message: response.deliveryUnconfirmed
          ? "Delivery could not be confirmed. Please check with FOS before sending this question again."
          : `The message was not sent. ${fallbackInstruction}`,
      };
  }
}

function formatRetryWait(retryAfterSeconds?: number): string {
  if (!retryAfterSeconds || retryAfterSeconds <= 60) return "about a minute";
  const minutes = Math.ceil(retryAfterSeconds / 60);
  return `about ${minutes} minutes`;
}

export const questionTypes = ["Professor or class tips", "How to prepare", "Academic advising direction", "Course planning", "Homework or exam strategy", "Study habits or tutoring", "Major or career path", "Research or lab opportunity", "Club or chapter question", "Other STEM question"] as const;
export const stemTracks = ["Math", "Computer Science", "Engineering", "Chemistry", "Biology", "Physics", "Pre-health", "Data science", "Environmental science", "Health sciences", "Nursing", "Agriculture and food systems", "General STEM"] as const;
export const urgencyLevels = ["Not urgent", "This week", "Before an exam", "Before registration", "ASAP"] as const;

const reviewSubmissionTokenPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const contactPayloadSchema = z.object({
  kind: z.enum(["mentor", "school_request", "review", "presentation_request"]),
  schoolName: z.string().trim().max(120).optional().default(""),
  schoolLabel: z.string().trim().max(80).optional().default(""),
  track: z.string().trim().max(80).optional().default("General STEM"),
  questionType: z.string().trim().max(100).optional().default("Other STEM question"),
  urgency: z.string().trim().max(80).optional().default("Not urgent"),
  name: z.string().trim().max(120).optional().default(""),
  replyEmail: z.string().trim().email().max(180).or(z.literal("")).optional().default(""),
  course: z.string().trim().max(120).optional().default(""),
  deadline: z.string().trim().max(120).optional().default(""),
  question: z.string().trim().max(4000).optional().default(""),
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]).optional(),
  feedback: z.string().trim().max(4000).optional(),
  submissionToken: z.string().trim().regex(reviewSubmissionTokenPattern, "A valid submission token is required.").optional(),
  tried: z.string().trim().max(3000).optional().default(""),
  schoolRequestNote: z.string().trim().max(3000).optional().default(""),
  sourcePath: z.string().trim().max(200).optional().default(""),
  website: z.string().trim().max(200).optional().default(""),
  campusCode: z.string().trim().max(40).optional().default(""),
  answerAreaId: z.string().trim().max(120).optional().default(""),
  answerAreaLabel: z.string().trim().max(160).optional().default(""),
  context: z.string().trim().max(1000).optional().default(""),
  routeCode: z.string().trim().max(40).optional().default(""),
  questionCode: z.string().trim().max(40).optional().default(""),
  urgencyCode: z.string().trim().max(40).optional().default(""),
  subjectNote: z.string().trim().max(120).optional().default(""),
  requestId: z.string().trim().max(64).optional().default(""),
  majorId: z.string().trim().max(120).optional().default(""),
  grades: z.string().trim().max(80).optional().default(""),
  groupSize: z.string().trim().max(80).optional().default(""),
  visitDates: z.string().trim().max(500).optional().default(""),
  visitNotes: z.string().trim().max(1000).optional().default(""),
}).strict().superRefine((payload, context) => {
  if (payload.kind !== "review" && !payload.replyEmail) context.addIssue({ code: "custom", path: ["replyEmail"], message: "A reply email is required." });
  if (payload.kind === "review" && !payload.rating) context.addIssue({ code: "custom", path: ["rating"], message: "A rating is required." });
  if (payload.kind === "review" && !payload.submissionToken) context.addIssue({ code: "custom", path: ["submissionToken"], message: "A submission token is required." });
  if (payload.kind === "mentor" && !payload.question) context.addIssue({ code: "custom", path: ["question"], message: "A question is required." });
  if (payload.kind === "school_request" && !payload.schoolRequestNote && !payload.question) context.addIssue({ code: "custom", path: ["schoolRequestNote"], message: "A request note is required." });
  if (payload.kind === "school_request" && !payload.schoolName) context.addIssue({ code: "custom", path: ["schoolName"], message: "A school name is required." });
  if (payload.kind === "presentation_request" && !payload.schoolName) context.addIssue({ code: "custom", path: ["schoolName"], message: "A school name is required." });
  if (payload.kind === "presentation_request" && !payload.name) context.addIssue({ code: "custom", path: ["name"], message: "A name is required." });
  if (payload.kind === "presentation_request" && !isChapterId(payload.campusCode)) context.addIssue({ code: "custom", path: ["campusCode"], message: "Choose a chapter." });
});

export type ContactPayload = z.infer<typeof contactPayloadSchema>;

export function sanitizeSubjectComponent(value: string) {
  return value.replaceAll(/[\r\n\u2028\u2029]+/g, " ").replaceAll(/\s+/g, " ").trim();
}

export function buildContactSubject(payload: ContactPayload) {
  if (payload.kind === "presentation_request") {
    const school = sanitizeSubjectComponent(payload.schoolName);
    const chapter = isChapterId(payload.campusCode) ? getChapter(payload.campusCode).name : "";
    return `[Future of STEM] Presentation request${school ? ` - ${school}` : ""}${chapter ? ` (${chapter} chapter)` : ""}`;
  }
  if (payload.kind === "school_request") {
    const school = sanitizeSubjectComponent(payload.schoolName);
    return `[Future of STEM] Chapter request${school ? ` - ${school}` : ""}`;
  }
  const school = sanitizeSubjectComponent(payload.schoolLabel || payload.schoolName || "Student");
  const track = sanitizeSubjectComponent(payload.track || "General STEM");
  const questionType = sanitizeSubjectComponent(payload.questionType || "Question");
  const course = sanitizeSubjectComponent(payload.course);
  return `[FOS-ASK] ${school} · ${track}: ${questionType}${course ? ` - ${course}` : ""}`;
}

export function buildContactText(payload: ContactPayload) {
  if (payload.kind === "presentation_request") return [
    "Future of STEM presentation request",
    "",
    `Chapter: ${isChapterId(payload.campusCode) ? getChapter(payload.campusCode).name : "[not selected]"}`,
    `School and town: ${payload.schoolName}`,
    `Teacher or counsellor: ${payload.name}`,
    `Reply email: ${payload.replyEmail}`,
    `Grades: ${payload.grades || "[not provided]"}`,
    `Group: ${payload.groupSize || "[not provided]"}`,
    `Dates or weeks that work: ${payload.visitDates || "[not provided]"}`,
    `Source page: ${payload.sourcePath || "[unknown]"}`,
    "",
    "Anything we should know (parking, check-in, room, topics):",
    payload.visitNotes || "[not provided]",
    "",
    "Nothing is booked yet. Reply to this teacher to agree on a date.",
  ].join("\n");
  if (payload.kind === "school_request") return ["Future of STEM chapter request", "", `College: ${payload.schoolName}`, `Student: ${payload.name || "[not provided]"}`, `Reply email: ${payload.replyEmail}`, `Source page: ${payload.sourcePath || "[unknown]"}`, "", payload.schoolRequestNote || payload.question, "", "Reply to this student to talk it through."].join("\n");
  return ["Future of STEM question", "", `School: ${payload.schoolName || "[not selected]"}`, `Track: ${payload.track}`, `Question type: ${payload.questionType}`, `Urgency: ${payload.urgency}`, `Name: ${payload.name || "[not provided]"}`, `Reply email: ${payload.replyEmail}`, `Course / professor / major: ${payload.course || "[not provided]"}`, `Deadline: ${payload.deadline || "[not provided]"}`, `Source page: ${payload.sourcePath || "[unknown]"}`, "", "Question:", payload.question, "", "What the student already tried / context:", payload.tried || "[not provided]"].join("\n");
}

export function buildContactHtml(payload: ContactPayload) { return buildContactHtmlFromText(buildContactText(payload)); }
export function buildContactHtmlFromText(text: string) { return `<pre style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace; white-space: pre-wrap; line-height: 1.5;">${escapeHtml(text)}</pre>`; }
function escapeHtml(value: string) { return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;"); }
