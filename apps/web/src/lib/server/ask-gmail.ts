import "server-only";
import { createHash } from "node:crypto";
import nodemailer from "nodemailer";

const account = "fosclemsonask@gmail.com";
const dedupeWindowMs = 15 * 60 * 1000;
const maxRememberedSends = 2048;
type SendInput = { to: string[]; cc: string[]; replyTo: string[]; subject: string; text: string; requestKey: string };
type Accepted = { messageId: string };
type SendFailure = "authentication" | "recipient_rejected" | "partial_delivery" | "delivery_unconfirmed" | "provider_rejected";
export class GmailAskSendError extends Error {
  constructor(readonly reason: SendFailure) { super(reason); this.name = "GmailAskSendError"; }
}
const recentSends = new Map<string, { expiresAt: number; promise: Promise<Accepted> }>();

export function getAskTransport(): "resend" | "gmail" | null {
  const configured = process.env.FOS_ASK_TRANSPORT?.trim().toLowerCase() || "resend";
  return configured === "resend" || configured === "gmail" ? configured : null;
}
function appPassword() { return process.env.FOS_GMAIL_APP_PASSWORD?.replace(/\s/g, "") || ""; }
export function isGmailAskConfigured() { return /^[a-zA-Z0-9]{16}$/.test(appPassword()); }

// This suppresses duplicate clicks on a warm instance only. SMTP does not provide
// Resend's durable idempotency guarantee across instances or cold starts.
export function sendGmailAsk(input: SendInput): Promise<Accepted> {
  const now = Date.now();
  for (const [key, entry] of recentSends) if (entry.expiresAt <= now) recentSends.delete(key);
  const key = createHash("sha256").update(JSON.stringify(input)).digest("hex");
  const existing = recentSends.get(key);
  if (existing) return existing.promise;
  if (recentSends.size >= maxRememberedSends) return Promise.reject(new GmailAskSendError("provider_rejected"));
  const promise = deliver(input).catch((error: unknown) => {
    // Keep ambiguous outcomes to prevent another send on this instance.
    if (error instanceof GmailAskSendError && !["delivery_unconfirmed", "partial_delivery"].includes(error.reason)) recentSends.delete(key);
    throw error;
  });
  recentSends.set(key, { expiresAt: now + dedupeWindowMs, promise });
  return promise;
}

async function deliver(input: SendInput): Promise<Accepted> {
  if (!isGmailAskConfigured()) throw new GmailAskSendError("authentication");
  const transport = nodemailer.createTransport({
    host: "smtp.gmail.com", port: 465, secure: true,
    pool: true, maxConnections: 1, maxMessages: 1, maxRequeues: 0,
    auth: { user: account, pass: appPassword() },
    connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 8000,
    tls: { minVersion: "TLSv1.2" },
    disableFileAccess: true, disableUrlAccess: true, logger: false, debug: false,
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const delivery = transport.sendMail({
      from: { name: "Future of STEM", address: account },
      to: input.to, cc: input.cc, replyTo: input.replyTo,
      subject: input.subject, text: input.text,
      envelope: { from: account, to: [...input.to, ...input.cc] },
      disableFileAccess: true, disableUrlAccess: true,
    });
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => { reject(new GmailAskSendError("delivery_unconfirmed")); transport.close(); }, 12000);
    });
    const result = await Promise.race([delivery, deadline]);
    const accepted = new Set((result.accepted || []).map(address => String(address).toLowerCase()));
    const intended = [...input.to, ...input.cc].map(address => address.toLowerCase());
    if (result.rejected?.length || !intended.every(address => accepted.has(address))) throw new GmailAskSendError("partial_delivery");
    return { messageId: result.messageId };
  } catch (error: unknown) {
    if (error instanceof GmailAskSendError) throw error;
    const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
    if (code === "EAUTH") throw new GmailAskSendError("authentication");
    if (code === "EENVELOPE") throw new GmailAskSendError("recipient_rejected");
    if (code === "EMESSAGE") throw new GmailAskSendError("provider_rejected");
    throw new GmailAskSendError("delivery_unconfirmed");
  } finally { if (timer) clearTimeout(timer); transport.close(); }
}
