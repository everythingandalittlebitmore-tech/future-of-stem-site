import { afterEach, describe, expect, it } from "vitest";
import { POST } from "@/app/api/contact/route";
import { buildContactSubject, contactPayloadSchema } from "@/lib/public-site/contact";

const validPayload = {
  kind: "mentor" as const,
  replyEmail: "student@example.edu",
  question: "How should I prepare for this course?",
};

function contactRequest(
  body: unknown,
  headers: Record<string, string> = {},
  url = "https://futureofstem.test/api/contact",
) {
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

describe("contact request boundary", () => {
  afterEach(() => {
    delete process.env.RESEND_API_KEY;
    delete process.env.FOS_FROM_EMAIL;
    delete process.env.FOSCLEMSONEMAIL;
    delete process.env.FOS_MENTOR_EMAIL;
  });

  it("requires a JSON content type", async () => {
    const response = await POST(new Request("https://futureofstem.test/api/contact", {
      method: "POST",
      body: JSON.stringify(validPayload),
    }));
    expect(response.status).toBe(415);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("rejects a mismatched browser origin", async () => {
    const response = await POST(contactRequest(validPayload, { origin: "https://attacker.example" }));
    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({ ok: false, mode: "invalid" });
  });

  it("returns Retry-After when the bounded fallback rate limit is exceeded", async () => {
    const headers = { "x-forwarded-for": "192.0.2.231" };
    for (let index = 0; index < 20; index += 1) {
      const response = await POST(contactRequest(validPayload, headers));
      expect(response.status).toBe(503);
    }
    const limited = await POST(contactRequest(validPayload, headers));
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);
    await expect(limited.json()).resolves.toMatchObject({ ok: false, mode: "rate_limited" });
  });

  it("accepts a browser same-origin signal when a proxy normalizes the request host", async () => {
    const response = await POST(contactRequest(validPayload, {
      origin: "http://127.0.0.1:3001",
      "sec-fetch-site": "same-origin",
      "x-forwarded-for": "192.0.2.232",
    }, "http://localhost:3001/api/contact"));
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({ ok: false, mode: "unavailable" });
  });

  it("stores only a one-way rate-limit key rather than the raw connection address", async () => {
    const address = "192.0.2.233";
    await POST(contactRequest(validPayload, { "x-forwarded-for": address }));
    const store = (globalThis as typeof globalThis & {
      __fosContactRateLimit?: Map<string, unknown>;
    }).__fosContactRateLimit;
    const keys = Array.from(store?.keys() ?? []);
    expect(keys).not.toContain(address);
    expect(keys).toEqual(expect.arrayContaining([expect.stringMatching(/^[a-f0-9]{64}$/)]));
  });

  it("strips line breaks from generated subjects", () => {
    const parsed = contactPayloadSchema.parse({
      ...validPayload,
      schoolLabel: "Clemson\r\nBcc: someone@example.com",
      course: "ENGR 1000\nInjected",
    });
    const subject = buildContactSubject(parsed);
    expect(subject).not.toMatch(/[\r\n]/);
    expect(subject).toContain("Clemson Bcc: someone@example.com");
  });
});
