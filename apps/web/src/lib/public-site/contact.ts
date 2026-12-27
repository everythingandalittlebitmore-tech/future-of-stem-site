import { z } from "zod";
import { chapters, NO_COLLEGE } from "@/lib/public-site/chapters";
import { EMAIL } from "@/lib/public-site/email";
import { feedbackChoices } from "@/lib/public-site/feedback-choices";

export type ContactFailure = "invalid" | "too_large" | "rate_limited" | "unavailable" | "send_failed";
export type ContactResponse =
  | { ok: true; mode: "sent" | "ignored" }
  | { ok: false; mode: ContactFailure; error: string; retryAfterSeconds?: number };

// The faster checks build code from text, which this site's security rules block. These don't.
z.config({ jitless: true });

/** Half of a broken emoji can't go in an email, so it's dropped. */
const text = (max: number) => z.string().overwrite((value) => value.replaceAll(/\p{Surrogate}/gu, "")).trim().max(max);
const optional = (max: number) => text(max).optional().default("");
const shared = {
  /** Hidden from people. Only robots fill it in. */
  website: optional(200),
  sourcePath: optional(200),
  /** The address on the message this one corrects, when someone fixes a typo and sends again. */
  corrects: optional(180),
};
const from = { name: text(120).min(1), email: z.string().trim().max(180).regex(EMAIL) };

/** Exactly what each form sends. */
export const contactPayloadSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("talk"), ...from, school: text(200).min(1), college: z.enum(["", NO_COLLEGE, ...chapters.map((chapter) => chapter.id)]).optional().default(""), note: optional(2000), ...shared }).strict(),
  z.object({ kind: z.literal("chapter"), ...from, school: text(200).min(1), note: optional(2000), ...shared }).strict(),
  z.object({ kind: z.literal("question"), email: from.email, question: text(4000).min(1), major: optional(120), college: z.enum(["", ...chapters.map((chapter) => chapter.id)]).optional().default(""), ...shared }).strict(),
  // `visit` tells two students who wrote the same thing apart from one student who pressed Send twice.
  z.object({ kind: z.literal("feedback"), rating: z.number().int().min(1).max(5), feedback: optional(4000), school: optional(200), visit: optional(64), ...shared }).strict(),
]);
export type ContactPayload = z.infer<typeof contactPayloadSchema>;

const oneLine = (value: string) => value.replaceAll(/[\r\n\u2028\u2029]+/g, " ").replaceAll(/\s+/g, " ").trim();
const shorten = (value: string, max: number) => (value.length > max ? `${value.slice(0, max - 1).replace(/\p{Surrogate}$/u, "").trimEnd()}…` : value);
/** "Example High School, Greenville" reads better as "Example High School" in the middle of a sentence. */
const schoolOnly = (value: string) => oneLine(value).split(",")[0].trim() || oneLine(value);
/** "Ms. Rivera" stays "Ms. Rivera", but "Dana Rivera" is just "Dana". */
const greeting = (name: string) => (/^(mr|mrs|ms|miss|mx|dr|prof|professor|coach|sr|sra)\b/i.test(name) ? oneLine(name) : oneLine(name).split(" ")[0]);
const usefulness = (rating: number) => feedbackChoices.find((choice) => Number(choice.value) === rating)?.label ?? "";

const chapterFor = (college?: string) => chapters.find((chapter) => chapter.id === college);

/** The answer to "What college are you closest to?", in words. */
export const closestCollege = (college: string) => chapterFor(college)?.college ?? (college ? "None of these" : "Not picked");

/** Starts with the college, so requests sort themselves by chapter in an inbox. */
export const talkSubject = (school: string, college?: string) => `${[chapterFor(college)?.short, "Talk request"].filter(Boolean).join(" ").replace(/ Talk/, " talk")}${school ? `: ${school}` : ""}`;

/** The questions that get a visit moving. Someone who picked no college is asked, and someone too far away isn't promised anything. */
function talkReply(payload: Extract<ContactPayload, { kind: "talk" }>) {
  const chapter = chapterFor(payload.college);
  const thanks = `Thanks for asking us to visit ${schoolOnly(payload.school)}.`;
  if (payload.college === NO_COLLEGE) return [`${thanks} We usually visit schools within about an hour of Clemson, Boston, Lowell or Boulder. How far are you from the closest one?`];
  const questions = [
    ...(chapter ? [] : ["Which are you closest to: Clemson, MCPHS, UMass Lowell or CU Boulder?"]),
    "Which days and class times could work? We need about 45 minutes.",
    "About how many students?",
    "Is there a TV or projector we can plug a laptop into?",
  ];
  return [
    `${thanks} ${chapter?.status === "new" ? `Our ${chapter.near} chapter starts its visits in spring 2027. ` : ""}${chapter ? "Three" : "Four"} quick questions so we can set it up${payload.note ? ". Skip any you’ve already answered" : ""}:`,
    "",
    ...questions.map((question, index) => `${index + 1}. ${question}`),
  ];
}

/** The first reply, ready for Niels to send as it is. */
export function buildReadyReply(payload: ContactPayload) {
  if (payload.kind === "talk") return {
    subject: `Future of STEM at ${schoolOnly(payload.school)}`,
    body: [
      `Hi ${greeting(payload.name)},`,
      "",
      ...talkReply(payload),
      "",
      "Niels",
    ].join("\n"),
  };
  if (payload.kind === "chapter") return {
    subject: `Future of STEM at ${schoolOnly(payload.school)}`,
    body: [
      `Hi ${greeting(payload.name)},`,
      "",
      `Thanks for wanting to start Future of STEM at ${schoolOnly(payload.school)}. Is there a good time this week or next to talk it through?`,
      "",
      "Niels",
    ].join("\n"),
  };
  return null;
}

function subjectFor(payload: ContactPayload) {
  switch (payload.kind) {
    case "talk": return talkSubject(payload.school, payload.college);
    case "chapter": return `Start a chapter: ${payload.school}`;
    case "question": return `Question: ${shorten(oneLine(payload.question), 60)}`;
    case "feedback": return `Talk feedback: ${usefulness(payload.rating).toLowerCase()} useful${payload.school ? `, ${payload.school}` : ""}`;
  }
}

function rowsFor(payload: ContactPayload): [label: string, value: string][] {
  switch (payload.kind) {
    case "talk": return [["Name", payload.name], ["Email", payload.email], ["School", payload.school], ["Closest college", closestCollege(payload.college)], ["Anything else", payload.note || "Left blank"]];
    case "chapter": return [["Name", payload.name], ["Email", payload.email], ["College", payload.school], ["Message", payload.note || "Left blank"]];
    case "question": return [["Question", payload.question], ["Major", payload.major ? `${payload.major}${payload.college ? ` at ${closestCollege(payload.college)}` : ""}` : "Not picked"], ["Email", payload.email]];
    case "feedback": return [["Useful?", `${usefulness(payload.rating)} (${payload.rating} out of 5)`], ["What they wrote", payload.feedback || "Left blank"], ["High school", payload.school || "Left blank"]];
  }
}

/** The email Niels gets. */
export function buildEmail(payload: ContactPayload) {
  const reply = buildReadyReply(payload);
  const rows = rowsFor(payload);
  const email = "email" in payload ? payload.email : "";
  const corrected = payload.corrects ? `This replaces the message sent a moment ago from ${payload.corrects}.` : "";
  const how = reply && "name" in payload ? `Hitting reply writes to ${payload.name}.` : email ? "Hitting reply writes to them." : "Feedback is anonymous, so there’s no one to reply to.";

  const cell = "padding:10px 14px 10px 0;border-bottom:1px solid #e3e6e4;font-size:16px;line-height:1.5;vertical-align:top;";
  const paragraph = (value: string) => `<p style="margin:0 0 18px;font-size:16px;line-height:1.5;">${escapeHtml(value)}</p>`;
  const html = [
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>',
    '<body style="margin:0;padding:24px;background:#ffffff;color:#16211f;font-family:Arial,Helvetica,sans-serif;"><div style="max-width:620px;margin:0 auto;">',
    corrected ? paragraph(corrected) : "",
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">',
    ...rows.map(([label, value]) => `<tr><td style="${cell}color:#47524f;white-space:nowrap;">${escapeHtml(label)}</td><td style="${cell}font-weight:600;">${label === "Email" ? `<a href="mailto:${escapeHtml(encodeURIComponent(value).replaceAll("%40", "@"))}" style="color:#006b63;">${escapeHtml(value)}</a>` : escapeHtml(value).replaceAll("\n", "<br>")}</td></tr>`),
    "</table>",
    `<p style="margin:18px 0 0;color:#47524f;font-size:15px;line-height:1.5;">${escapeHtml(how)}</p>`,
    ...(reply ? [
      '<h2 style="margin:26px 0 0;font-size:19px;">A reply you can send</h2>',
      `<div style="margin-top:12px;padding:18px 20px;background:#f3f6f5;font-size:16px;line-height:1.55;">${escapeHtml(reply.body).replaceAll("\n", "<br>")}</div>`,
      `<p style="margin:16px 0 0;"><a href="${escapeHtml(`mailto:${encodeURIComponent(email).replaceAll("%40", "@")}?subject=${encodeURIComponent(reply.subject)}&body=${encodeURIComponent(reply.body.replaceAll("\n", "\r\n"))}`)}" style="color:#006b63;font-size:16px;font-weight:700;">Open this reply in my email</a></p>`,
    ] : []),
    "</div></body></html>",
  ].join("");

  return {
    subject: oneLine(`${payload.corrects ? "Corrected: " : ""}${subjectFor(payload)}`),
    replyTo: email || undefined,
    text: [
      ...(corrected ? [corrected, ""] : []),
      ...rows.map(([label, value]) => `${label}: ${value}`),
      "",
      how,
      ...(reply ? ["", "A reply you can send:", "", reply.body] : []),
    ].join("\n"),
    html,
  };
}

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}
