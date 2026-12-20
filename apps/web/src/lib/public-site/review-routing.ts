import { sanitizeSubjectComponent } from "@/lib/public-site/contact";

export type ReviewRating = 1 | 2 | 3 | 4 | 5;

export const reviewRatingLabels: Record<ReviewRating, string> = {
  1: "Not helpful",
  2: "Slightly helpful",
  3: "Somewhat helpful",
  4: "Very helpful",
  5: "Extremely helpful",
};

export type PresentationReviewEmailInput = {
  rating: ReviewRating;
  feedback?: string;
  replyEmail?: string;
  requestId?: string;
  sourcePath?: string;
  receivedAt?: string;
};

export function createReviewRequestId(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "";
  for (let index = 0; index < 4; index += 1) {
    id += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `REV-${id}`;
}

export function normalizeReviewRequestId(value?: string): string {
  const normalized = (value ?? "")
    .trim()
    .toUpperCase()
    .replaceAll(/[^A-Z0-9]+/g, "-")
    .replaceAll(/-+/g, "-")
    .replaceAll(/^-|-$/g, "");
  const suffix = normalized.startsWith("REV-") ? normalized.slice(4) : normalized;
  const safeSuffix = suffix.replaceAll(/[^A-Z0-9]/g, "").slice(0, 8);
  return `REV-${safeSuffix || createReviewRequestId().slice(4)}`;
}

export function buildReviewSubject(input: PresentationReviewEmailInput): string {
  return sanitizeSubjectComponent(
    `[REVIEW] ${input.rating}/5 ${reviewRatingLabels[input.rating]} · ${normalizeReviewRequestId(input.requestId)}`,
  );
}

export function buildReviewText(input: PresentationReviewEmailInput): string {
  const requestId = normalizeReviewRequestId(input.requestId);
  const receivedAt = input.receivedAt || new Date().toISOString();
  return [
    "Future of STEM presentation review",
    "",
    `Rating: ${input.rating}/5 - ${reviewRatingLabels[input.rating]}`,
    `Request ID: ${requestId}`,
    "Campus: Clemson",
    `Student reply email: ${input.replyEmail || "[not provided]"}`,
    `Source page: ${input.sourcePath || "[unknown]"}`,
    `Received: ${receivedAt}`,
    "",
    "Student feedback:",
    input.feedback || "[No written feedback provided.]",
  ].join("\n");
}

export function buildReviewHtml(input: PresentationReviewEmailInput): string {
  const requestId = normalizeReviewRequestId(input.requestId);
  const label = reviewRatingLabels[input.rating];
  const receivedAt = input.receivedAt || new Date().toISOString();
  const details = [
    ["Rating", `${input.rating}/5 — ${label}`],
    ["Request ID", requestId],
    ["Campus", "Clemson"],
    ["Reply email", input.replyEmail || "Not provided"],
    ["Source page", input.sourcePath || "Unknown"],
    ["Received", receivedAt],
  ].map(([name, value]) => [
    '<tr><td style="padding:8px 14px 8px 0;color:#66716d;font-size:13px;vertical-align:top;white-space:nowrap;">',
    escapeHtml(name),
    '</td><td style="padding:8px 0;color:#16211f;font-size:14px;font-weight:600;vertical-align:top;word-break:break-word;">',
    escapeHtml(value),
    "</td></tr>",
  ].join("")).join("");

  return [
    "<!doctype html>",
    '<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>',
    '<body style="margin:0;background:#f6efe1;color:#16211f;font-family:Arial,Helvetica,sans-serif;">',
    `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${input.rating}/5 ${escapeHtml(label)} presentation review</div>`,
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f6efe1;">',
    '<tr><td align="center" style="padding:28px 12px;">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background:#ffffff;border:1px solid #dfe3de;border-radius:20px;overflow:hidden;">',
    '<tr><td style="height:8px;background:#D7A23A;font-size:0;line-height:0;">&nbsp;</td></tr>',
    '<tr><td style="padding:30px 32px 12px;">',
    '<div style="color:#8a681d;font-size:11px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;">Presentation feedback</div>',
    `<h1 style="margin:12px 0 0;color:#16211f;font-size:28px;line-height:1.2;letter-spacing:-0.6px;">${input.rating}/5 — ${escapeHtml(label)}</h1>`,
    "</td></tr>",
    '<tr><td style="padding:12px 32px 8px;">',
    '<div style="border-left:4px solid #D7A23A;background:#f8faf8;border-radius:0 12px 12px 0;padding:18px 20px;">',
    '<div style="color:#66716d;font-size:11px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;">Student feedback</div>',
    `<div style="margin-top:9px;color:#16211f;font-size:16px;line-height:1.65;">${escapeHtml(input.feedback || "No written feedback was provided.").replaceAll("\n", "<br>")}</div>`,
    "</div></td></tr>",
    `<tr><td style="padding:18px 32px 28px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">${details}</table></td></tr>`,
    '<tr><td style="border-top:1px solid #edf0ec;padding:18px 32px;color:#7a8580;font-size:12px;line-height:1.5;">Sent privately through the Future of STEM website.</td></tr>',
    "</table></td></tr></table></body></html>",
  ].join("");
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
