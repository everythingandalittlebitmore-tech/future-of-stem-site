import { z } from "zod";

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
  schoolName: z.string().trim().max(200).optional().default(""),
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
  schoolRequestNote: z.string().trim().max(2000).optional().default(""),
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
  visitNotes: z.string().trim().max(2000).optional().default(""),
  /** The address on the request this one corrects, when someone fixes a typo and sends again. */
  corrects: z.string().trim().max(180).optional().default(""),
}).strict().superRefine((payload, context) => {
  if (payload.kind !== "review" && !payload.replyEmail) context.addIssue({ code: "custom", path: ["replyEmail"], message: "A reply email is required." });
  if (payload.kind === "review" && !payload.rating) context.addIssue({ code: "custom", path: ["rating"], message: "A rating is required." });
  if (payload.kind === "review" && !payload.submissionToken) context.addIssue({ code: "custom", path: ["submissionToken"], message: "A submission token is required." });
  if (payload.kind === "mentor" && !payload.question) context.addIssue({ code: "custom", path: ["question"], message: "A question is required." });
  if (payload.kind === "school_request" && !payload.name) context.addIssue({ code: "custom", path: ["name"], message: "A name is required." });
  if (payload.kind === "school_request" && !payload.schoolName) context.addIssue({ code: "custom", path: ["schoolName"], message: "A school name is required." });
  if (payload.kind === "presentation_request" && !payload.schoolName) context.addIssue({ code: "custom", path: ["schoolName"], message: "A school name is required." });
  if (payload.kind === "presentation_request" && !payload.name) context.addIssue({ code: "custom", path: ["name"], message: "A name is required." });
});

export type ContactPayload = z.infer<typeof contactPayloadSchema>;

export function sanitizeSubjectComponent(value: string) {
  return value.replaceAll(/[\r\n\u2028\u2029]+/g, " ").replaceAll(/\s+/g, " ").trim();
}

export function buildContactSubject(payload: ContactPayload) {
  const corrected = payload.corrects ? "Corrected: " : "";
  const school = sanitizeSubjectComponent(payload.schoolName);
  if (payload.kind === "presentation_request") return `${corrected}Talk request: ${school}`;
  if (payload.kind === "school_request") return `${corrected}Start a chapter: ${school}`;
  const from = sanitizeSubjectComponent(payload.schoolLabel || payload.schoolName || "Student");
  const track = sanitizeSubjectComponent(payload.track || "General STEM");
  const questionType = sanitizeSubjectComponent(payload.questionType || "Question");
  const course = sanitizeSubjectComponent(payload.course);
  return `[FOS-ASK] ${from} · ${track}: ${questionType}${course ? ` - ${course}` : ""}`;
}

/** "Example High School, Greenville" reads better as "Example High School" in the middle of a sentence. */
function schoolOnly(value: string) {
  return sanitizeSubjectComponent(value).split(",")[0].trim() || sanitizeSubjectComponent(value);
}

/** The first reply, ready for Niels to send as it is. */
export function buildReadyReply(payload: ContactPayload) {
  if (payload.kind === "presentation_request") return {
    subject: `Future of STEM at ${schoolOnly(payload.schoolName)}`,
    body: [
      `Hi ${payload.name},`,
      "",
      `Thanks for asking us to visit ${schoolOnly(payload.schoolName)}. Three quick questions so we can set it up:`,
      "",
      "1. Which days and class times could work? We need about 45 minutes.",
      "2. About how many students?",
      "3. Is there a TV or projector we can plug a laptop into?",
      "",
      "Niels",
    ].join("\n"),
  };
  if (payload.kind === "school_request") return {
    subject: `Future of STEM at ${schoolOnly(payload.schoolName)}`,
    body: [
      `Hi ${payload.name},`,
      "",
      `Thanks for wanting to start Future of STEM at ${schoolOnly(payload.schoolName)}. Is there a good time this week or next to talk it through?`,
      "",
      "Niels",
    ].join("\n"),
  };
  return null;
}

function contactRows(payload: ContactPayload): [string, string][] {
  const chapter = payload.kind === "school_request";
  return [
    ["Name", payload.name],
    ["Email", payload.replyEmail],
    [chapter ? "College" : "School and town", payload.schoolName],
    [chapter ? "Message" : "Anything else", (chapter ? payload.schoolRequestNote || payload.question : payload.visitNotes) || "Left blank"],
  ];
}

export function buildContactText(payload: ContactPayload) {
  const reply = buildReadyReply(payload);
  if (reply) return [
    ...(payload.corrects ? [`This replaces the request sent a moment ago from ${payload.corrects}.`, ""] : []),
    ...contactRows(payload).map(([label, value]) => `${label}: ${value}`),
    "",
    `Hit reply to write to ${payload.name}. Here's a reply you can send:`,
    "",
    reply.body,
  ].join("\n");
  return ["Future of STEM question", "", `School: ${payload.schoolName || "[not selected]"}`, `Track: ${payload.track}`, `Question type: ${payload.questionType}`, `Urgency: ${payload.urgency}`, `Name: ${payload.name || "[not provided]"}`, `Reply email: ${payload.replyEmail}`, `Course / professor / major: ${payload.course || "[not provided]"}`, `Deadline: ${payload.deadline || "[not provided]"}`, `Source page: ${payload.sourcePath || "[unknown]"}`, "", "Question:", payload.question, "", "What the student already tried / context:", payload.tried || "[not provided]"].join("\n");
}

export function buildContactHtml(payload: ContactPayload) {
  const reply = buildReadyReply(payload);
  if (!reply) return buildContactHtmlFromText(buildContactText(payload));
  const cell = "padding:10px 14px 10px 0;border-bottom:1px solid #e3e6e4;font-size:16px;line-height:1.5;vertical-align:top;";
  const rows = contactRows(payload).map(([label, value]) =>
    `<tr><td style="${cell}color:#47524f;white-space:nowrap;">${escapeHtml(label)}</td><td style="${cell}font-weight:600;">${escapeHtml(value).replaceAll("\n", "<br>")}</td></tr>`).join("");
  const href = `mailto:${encodeURIComponent(payload.replyEmail).replaceAll("%40", "@")}?subject=${encodeURIComponent(reply.subject)}&body=${encodeURIComponent(reply.body.replaceAll("\n", "\r\n"))}`;
  return [
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>',
    '<body style="margin:0;padding:24px;background:#ffffff;color:#16211f;font-family:Arial,Helvetica,sans-serif;"><div style="max-width:620px;margin:0 auto;">',
    payload.corrects ? `<p style="margin:0 0 18px;font-size:16px;line-height:1.5;">This replaces the request sent a moment ago from ${escapeHtml(payload.corrects)}.</p>` : "",
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">${rows}</table>`,
    `<h2 style="margin:28px 0 0;font-size:19px;">A reply you can send</h2><p style="margin:6px 0 0;color:#47524f;font-size:15px;line-height:1.5;">Hitting reply writes to ${escapeHtml(payload.name)}.</p>`,
    `<div style="margin-top:12px;padding:18px 20px;background:#f3f6f5;font-size:16px;line-height:1.55;">${escapeHtml(reply.body).replaceAll("\n", "<br>")}</div>`,
    `<p style="margin:16px 0 0;"><a href="${escapeHtml(href)}" style="color:#006b63;font-size:16px;font-weight:700;">Open this reply in my email</a></p>`,
    "</div></body></html>",
  ].join("");
}

export function buildContactHtmlFromText(text: string) { return `<pre style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace; white-space: pre-wrap; line-height: 1.5;">${escapeHtml(text)}</pre>`; }
function escapeHtml(value: string) { return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;"); }
