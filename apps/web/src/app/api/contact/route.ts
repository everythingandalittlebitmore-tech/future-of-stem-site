import { createHash, createHmac, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getAskTransport, isGmailAskConfigured, sendGmailAsk, GmailAskSendError } from "@/lib/server/ask-gmail";
import { getClemsonAskArea, getClemsonAskRecipients } from "@/lib/public-site/ask-recipients";
import { CHAPTER_REQUEST_RECIPIENTS, getChapter, isChapterId } from "@/lib/public-site/chapters";
import { buildClemsonAskSubject, buildClemsonAskText, normalizeAnswerAreaId, normalizeAskQuestionCode, normalizeAskRouteCode, normalizeAskUrgencyCode } from "@/lib/public-site/ask-routing";
import { buildContactHtml, buildContactHtmlFromText, buildContactSubject, buildContactText, contactPayloadSchema, sanitizeSubjectComponent, type ContactPayload, type ContactResponse } from "@/lib/public-site/contact";
import { buildReviewHtml, buildReviewSubject, buildReviewText, createReviewRequestId, normalizeReviewRequestId, type PresentationReviewEmailInput } from "@/lib/public-site/review-routing";

export const runtime = "nodejs";
const MAX_BODY_BYTES = 16_384;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_MAP_MAX = 2_048;
const PROVIDER_TIMEOUT_MS = 8_000;
type RateEntry = { count: number; resetAt: number };
const contactGlobal = globalThis as typeof globalThis & {
  __fosContactRateLimit?: Map<string, RateEntry>;
  __fosContactRateLimitSalt?: Buffer;
};
const rateLimit = contactGlobal.__fosContactRateLimit ?? new Map<string, RateEntry>();
const rateLimitSalt = contactGlobal.__fosContactRateLimitSalt ?? randomBytes(32);
contactGlobal.__fosContactRateLimit = rateLimit;
contactGlobal.__fosContactRateLimitSalt = rateLimitSalt;

export function GET() {
  return json({ ok: true, available: isConfigured(), reviewAvailable: isReviewConfigured() });
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return json({ ok: false, mode: "invalid", error: "Send this request as JSON." }, 415);
  }
  if (!hasAllowedOrigin(request)) {
    return json({ ok: false, mode: "invalid", error: "This request could not be accepted." }, 403);
  }
  const declaredLength = Number(request.headers.get("content-length") || "0");
  if (declaredLength > MAX_BODY_BYTES) return json({ ok: false, mode: "too_large", error: "This message is too large." }, 413);

  let raw: unknown;
  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) return json({ ok: false, mode: "too_large", error: "This message is too large." }, 413);
    raw = JSON.parse(body);
  } catch {
    return json({ ok: false, mode: "invalid", error: "Check the highlighted fields and try again." }, 400);
  }

  if (raw && typeof raw === "object" && typeof (raw as { website?: unknown }).website === "string" && (raw as { website: string }).website.trim()) {
    return json({ ok: true, mode: "ignored" });
  }
  const limit = consumeRateLimit(clientKey(request));
  if (!limit.allowed) {
    return json(
      { ok: false, mode: "rate_limited", error: "Too many requests. Wait a few minutes and try again.", retryAfterSeconds: limit.retryAfterSeconds },
      429,
      { "Retry-After": String(limit.retryAfterSeconds) },
    );
  }

  const result = contactPayloadSchema.safeParse(raw);
  if (!result.success) return json({ ok: false, mode: "invalid", error: "Check the highlighted fields and try again." }, 400);
  const payload: ContactPayload = result.data.kind === "review"
    ? { ...result.data, requestId: normalizeReviewRequestId(result.data.requestId || createReviewRequestId()) }
    : result.data;
  const isReview = payload.kind === "review";
  const isClemsonAsk = payload.kind === "mentor" && (!payload.campusCode || payload.campusCode.toLowerCase() === "clemson") && (payload.campusCode.toLowerCase() === "clemson" || Boolean(payload.answerAreaId || payload.routeCode || payload.questionCode || payload.requestId));
  const answerArea = isClemsonAsk ? getClemsonAskArea(payload.answerAreaId) : null;
  const askEmailInput = answerArea ? {
    ...payload,
    answerAreaId: answerArea.id,
    answerAreaLabel: answerArea.label,
    canonicalAnswerAreaLabel: answerArea.id === "general" ? undefined : answerArea.label,
  } : payload;
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const to = isReview
    ? process.env.FOSCLEMSONEMAIL?.trim()
    : (isClemsonAsk ? process.env.FOSCLEMSONEMAIL : process.env.FOS_MENTOR_EMAIL)?.trim()
      || process.env.FOSCLEMSONEMAIL?.trim()
      || process.env.NEXT_PUBLIC_FOS_MENTOR_EMAIL?.trim();
  const from = process.env.FOS_FROM_EMAIL?.trim();
  // Presentation and chapter requests go to the recipient lists in src/lib/public-site/chapters.ts.
  const fileRecipients = payload.kind === "presentation_request" && isChapterId(payload.campusCode)
    ? getChapter(payload.campusCode).recipients.presentations
    : payload.kind === "school_request" ? CHAPTER_REQUEST_RECIPIENTS : null;
  const toList = fileRecipients ? [...fileRecipients] : to ? [to] : [];
  const askTransport = isClemsonAsk ? getAskTransport() : "resend";
  if (!askTransport || !toList.length || (askTransport === "gmail" ? !isGmailAskConfigured() : !resendApiKey || !from)) return json({ ok: false, mode: "unavailable", error: "We cannot send from the site right now. Copy the request text or use the addressed email draft." }, 503);

  let askRecipients: ReturnType<typeof getClemsonAskRecipients> | undefined;
  if (isClemsonAsk) {
    try {
      askRecipients = getClemsonAskRecipients(to ?? "", payload.replyEmail, payload.answerAreaId);
    } catch {
      console.error(JSON.stringify({ level: "error", message: "Ask recipient configuration is invalid" }));
      return json({ ok: false, mode: "unavailable", error: "We cannot send from the site right now. Please try again later." }, 503);
    }
  }

  const reviewInput: PresentationReviewEmailInput | null = isReview && payload.rating ? {
    rating: payload.rating,
    feedback: payload.feedback,
    replyEmail: payload.replyEmail,
    requestId: payload.requestId,
    sourcePath: payload.sourcePath,
    receivedAt: new Date().toISOString(),
  } : null;
  const subject = sanitizeSubjectComponent(reviewInput ? buildReviewSubject(reviewInput) : isClemsonAsk ? buildClemsonAskSubject(askEmailInput) : buildContactSubject(payload));
  const baseText = reviewInput ? buildReviewText(reviewInput) : isClemsonAsk ? buildClemsonAskText(askEmailInput) : buildContactText(payload);
  const text = askRecipients
    ? baseText + "\n\nAssigned responder (CC): " + askRecipients.responder
      + "\nReplying: Your first reply is addressed to the asker and FOS. Check the recipients before sending, and keep FOS included in follow-up replies."
    : baseText;
  if (askTransport === "gmail" && askRecipients) {
    try {
      const accepted = await sendGmailAsk({ to: askRecipients.to, cc: askRecipients.cc, replyTo: askRecipients.reply_to, subject, text, requestKey: contactIdempotencyKey(payload) });
      console.info(JSON.stringify({ message: "Clemson Ask accepted by Gmail", messageId: accepted.messageId }));
      return json({ ok: true, mode: "sent" });
    } catch (error: unknown) {
      const reason = error instanceof GmailAskSendError ? error.reason : "delivery_unconfirmed";
      console.error(JSON.stringify({ level: "error", message: "Clemson Ask Gmail send not confirmed", reason }));
      return json({ ok: false, mode: "send_failed", error: "We could not confirm delivery to everyone. Please wait before trying again.", deliveryUnconfirmed: reason === "delivery_unconfirmed" || reason === "partial_delivery" }, 502);
    }
  }
  const headers: Record<string, string> = {
    Authorization: `Bearer ${resendApiKey}`,
    "Content-Type": "application/json",
    "Idempotency-Key": contactIdempotencyKey(payload),
  };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        from,
        to: toList,
        ...(askRecipients?.cc.length ? { cc: askRecipients.cc } : {}),
        subject,
        text,
        html: reviewInput ? buildReviewHtml(reviewInput) : isClemsonAsk ? buildContactHtmlFromText(text) : buildContactHtml(payload),
        ...(askRecipients ? { reply_to: askRecipients.reply_to } : isReview && !payload.replyEmail ? {} : { reply_to: payload.replyEmail }),
        tags: reviewInput ? buildReviewTags(reviewInput) : isClemsonAsk ? buildAskTags(askEmailInput) : [{ name: "kind", value: payload.kind }, { name: "school", value: normalizeTagValue(payload.schoolLabel || payload.schoolName || "unknown") }, { name: "track", value: normalizeTagValue(payload.track || "general") }],
      }),
    });
    if (!response.ok) {
      const providerFailure = await classifyProviderFailure(response);
      console.error(JSON.stringify({ level: "error", message: "Contact provider rejected request", status: response.status, providerFailure }));
      return json({ ok: false, mode: "send_failed", error: "The message did not send. Copy the request text or use the addressed email draft." }, 502);
    }
    return json({ ok: true, mode: "sent" });
  } catch (error) {
    console.error(JSON.stringify({ level: "error", message: "Contact provider unavailable", error: error instanceof Error ? error.name : "unknown" }));
    return json({ ok: false, mode: "send_failed", error: "The message did not send. Copy the request text or use the addressed email draft." }, 502);
  } finally {
    clearTimeout(timeout);
  }
}

function json(body: ContactResponse | { ok: true; available: boolean; reviewAvailable?: boolean }, status = 200, extraHeaders: Record<string, string> = {}) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...extraHeaders } });
}
function isConfigured() {
  const transport = getAskTransport();
  if (transport === "gmail") return Boolean(isGmailAskConfigured() && process.env.FOSCLEMSONEMAIL?.trim());
  return transport === "resend" && Boolean(process.env.RESEND_API_KEY?.trim() && process.env.FOS_FROM_EMAIL?.trim() && (process.env.FOS_MENTOR_EMAIL?.trim() || process.env.FOSCLEMSONEMAIL?.trim() || process.env.NEXT_PUBLIC_FOS_MENTOR_EMAIL?.trim()));
}
function isReviewConfigured() { return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.FOS_FROM_EMAIL?.trim() && process.env.FOSCLEMSONEMAIL?.trim()); }
function hasAllowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") return false;
  // Browsers calculate Sec-Fetch-Site before framework/proxy URL normalization,
  // so it remains authoritative when a local or edge proxy rewrites the Host.
  if (fetchSite === "same-origin") return true;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const candidateHosts = [
      new URL(request.url).host,
      request.headers.get("host"),
      request.headers.get("x-forwarded-host")?.split(",")[0]?.trim(),
    ].filter((host): host is string => Boolean(host)).map((host) => host.toLowerCase());
    return candidateHosts.includes(originHost);
  } catch {
    return false;
  }
}
function clientKey(request: Request) {
  const connectionAddress = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")?.trim()
    || "local";
  return createHmac("sha256", rateLimitSalt).update(connectionAddress).digest("hex");
}
function consumeRateLimit(key: string) {
  const now = Date.now();
  for (const [candidate, entry] of rateLimit) if (entry.resetAt <= now) rateLimit.delete(candidate);
  if (rateLimit.size >= RATE_LIMIT_MAP_MAX && !rateLimit.has(key)) {
    const oldest = rateLimit.keys().next().value as string | undefined;
    if (oldest) rateLimit.delete(oldest);
  }
  const current = rateLimit.get(key);
  if (!current) { rateLimit.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS }); return { allowed: true, retryAfterSeconds: 0 }; }
  if (current.count >= RATE_LIMIT_MAX) return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  current.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
function contactIdempotencyKey(payload: ContactPayload) {
  if (payload.kind === "review") {
    if (!payload.submissionToken) throw new TypeError("A validated Review submission token is required.");
    return `fos-review-${payload.submissionToken}`;
  }
  const supplied = payload.requestId.replaceAll(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);
  if (supplied) return `fos-contact-${supplied}`;
  const day = new Date().toISOString().slice(0, 10);
  return `fos-contact-${createHash("sha256").update(JSON.stringify({ ...payload, website: "", day })).digest("hex").slice(0, 32)}`;
}
function buildReviewTags(input: PresentationReviewEmailInput) {
  return [
    { name: "kind", value: "review" },
    { name: "campus", value: "clemson" },
    { name: "rating", value: String(input.rating) },
  ];
}
function buildAskTags(payload: ContactPayload) {
  if (payload.answerAreaId) {
    return [
      { name: "kind", value: "ask" },
      { name: "campus", value: "clemson" },
      { name: "answer_area", value: normalizeTagValue(normalizeAnswerAreaId(payload.answerAreaId)) },
    ];
  }
  return [
    { name: "kind", value: "ask" },
    { name: "route", value: normalizeAskRouteCode(payload.routeCode).toLowerCase() },
    { name: "question", value: normalizeAskQuestionCode(payload.questionCode).toLowerCase() },
    { name: "urgency", value: normalizeAskUrgencyCode(payload.urgencyCode).toLowerCase() },
  ];
}

function normalizeTagValue(value: string) { return value.toLowerCase().replaceAll(/[^a-z0-9_-]/g, "_").replaceAll(/_+/g, "_").replaceAll(/^_|_$/g, "").slice(0, 256) || "unknown"; }

async function classifyProviderFailure(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (!body || typeof body !== "object" || !("message" in body) || typeof body.message !== "string") return "provider_rejected";
    const message = body.message.toLowerCase();
    if (response.status === 403 && message.includes("only send testing emails")) return "test_recipient_restriction";
    if (response.status === 403 && message.includes("domain") && message.includes("not verified")) return "sender_domain_unverified";
    return "provider_rejected";
  } catch {
    return "provider_rejected";
  }
}
