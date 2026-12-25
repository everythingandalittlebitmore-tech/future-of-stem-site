import { createHash, createHmac, randomBytes } from "node:crypto";
import { after, NextResponse } from "next/server";
import { FORM_RECIPIENTS } from "@/lib/public-site/chapters";
import { buildEmail, contactPayloadSchema, type ContactPayload, type ContactResponse } from "@/lib/public-site/contact";
import { saveToSheet } from "@/lib/server/sheet-backup";

/**
 * Every form on the site posts here, and every message is emailed to FORM_RECIPIENTS in
 * src/lib/public-site/chapters.ts. The only setting it can't work without is RESEND_API_KEY.
 */
export const runtime = "nodejs";

const MAX_BODY_BYTES = 16_384;
const PROVIDER_TIMEOUT_MS = 8_000;
const WINDOW_MS = 10 * 60 * 1000;
/** Per connection, per ten minutes. A whole class sends feedback at once from one school network. */
const LIMITS: Record<ContactPayload["kind"], number> = { talk: 20, chapter: 20, question: 40, feedback: 200 };
const LIMIT_MAP_MAX = 2_048;
/** Resend's own test sender. It only delivers to the address the Resend account was opened with. */
const TEST_SENDER = "Future of STEM <onboarding@resend.dev>";

type Entry = { count: number; resetAt: number };
const memory = globalThis as typeof globalThis & { __fosContact?: { seen: Map<string, Entry>; salt: Buffer } };
const { seen, salt } = (memory.__fosContact ??= { seen: new Map<string, Entry>(), salt: randomBytes(32) });

/** Lets us check that email is switched on without sending anything. */
export function GET() {
  return json({ ok: true, available: Boolean(process.env.RESEND_API_KEY?.trim()) });
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) return fail("invalid", 415);
  if (!sameSite(request)) return fail("invalid", 403);
  if (Number(request.headers.get("content-length") || "0") > MAX_BODY_BYTES) return fail("too_large", 413);

  let raw: unknown;
  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) return fail("too_large", 413);
    raw = JSON.parse(body);
  } catch {
    return fail("invalid", 400);
  }
  if (typeof (raw as { website?: unknown } | null)?.website === "string" && (raw as { website: string }).website.trim()) {
    return json({ ok: true, mode: "ignored" });
  }
  const parsed = contactPayloadSchema.safeParse(raw);
  if (!parsed.success) return fail("invalid", 400);
  const payload = parsed.data;

  const wait = tooMany(request, payload.kind);
  if (wait) return json({ ok: false, mode: "rate_limited", error: "Too many messages from this connection.", retryAfterSeconds: wait }, 429, { "Retry-After": String(wait) });

  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return fail("unavailable", 503);

  const email = buildEmail(payload);
  const backUp = (status: "sent" | "not sent") => {
    if (payload.kind === "talk" || payload.kind === "chapter") after(() => saveToSheet(payload, status));
  };
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey(payload) },
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
      body: JSON.stringify({
        from: process.env.FOS_FROM_EMAIL?.trim() || TEST_SENDER,
        to: [...FORM_RECIPIENTS],
        subject: email.subject,
        text: email.text,
        html: email.html,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
        tags: [{ name: "kind", value: payload.kind }],
      }),
    });
    if (response.ok) {
      backUp("sent");
      return json({ ok: true, mode: "sent" });
    }
    log("Email was refused", { status: response.status, reason: await refusal(response) });
  } catch (error) {
    log("Email service didn't answer", { reason: error instanceof Error ? error.name : "unknown" });
  }
  backUp("not sent");
  return fail("send_failed", 502);
}

const messages = {
  invalid: "Something in the message wasn't right.",
  too_large: "This message is too long.",
  unavailable: "The site can't send email right now.",
  send_failed: "The message did not send.",
} as const;
function fail(mode: keyof typeof messages, status: number) {
  return json({ ok: false, mode, error: messages[mode] }, status);
}
function json(body: ContactResponse | { ok: true; available: boolean }, status = 200, headers: Record<string, string> = {}) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}
/** Logs never hold what anyone typed. */
function log(message: string, detail: Record<string, unknown>) {
  console.error(JSON.stringify({ level: "error", message, ...detail }));
}

function sameSite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") return false;
  if (fetchSite === "same-origin") return true;
  try {
    const host = new URL(origin).host.toLowerCase();
    return [new URL(request.url).host, request.headers.get("host"), request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()]
      .some((candidate) => candidate?.toLowerCase() === host);
  } catch {
    return false;
  }
}

/** Seconds to wait, or 0. Counts live in this server's memory under a one-way key, never the address itself. */
function tooMany(request: Request, kind: ContactPayload["kind"]) {
  const now = Date.now();
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim() || "local";
  const key = `${kind}:${createHmac("sha256", salt).update(address).digest("hex")}`;
  for (const [known, entry] of seen) if (entry.resetAt <= now) seen.delete(known);
  if (seen.size >= LIMIT_MAP_MAX && !seen.has(key)) seen.delete(seen.keys().next().value as string);
  const entry = seen.get(key) ?? { count: 0, resetAt: now + WINDOW_MS };
  if (entry.count >= LIMITS[kind]) return Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
  seen.set(key, { ...entry, count: entry.count + 1 });
  return 0;
}

/** The same message twice in a day is one email. Changing anything makes it a new one. */
function idempotencyKey(payload: ContactPayload) {
  const day = new Date().toISOString().slice(0, 10);
  return `fos-${payload.kind}-${createHash("sha256").update(JSON.stringify({ ...payload, day })).digest("hex").slice(0, 32)}`;
}

async function refusal(response: Response) {
  const body = (await response.json().catch(() => null)) as { message?: unknown } | null;
  const message = typeof body?.message === "string" ? body.message.toLowerCase() : "";
  if (message.includes("only send testing emails")) return "test_sender_can_only_reach_the_account_owner";
  if (message.includes("not verified")) return "sender_domain_not_verified";
  if (response.status === 401 || response.status === 403) return "key_not_accepted";
  return "refused";
}
