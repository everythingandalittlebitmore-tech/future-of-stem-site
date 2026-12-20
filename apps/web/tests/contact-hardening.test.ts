import { describe, expect, it } from "vitest";
import { GET, POST } from "@/app/api/contact/route";
import { contactFailureRecovery, contactPayloadSchema } from "@/lib/public-site/contact";

describe("contact endpoint hardening", () => {
  it("accepts a complete chapter request without requiring a mentor question", () => {
    expect(contactPayloadSchema.safeParse({
      kind: "school_request",
      schoolName: "Example University",
      name: "Student",
      replyEmail: "student@example.edu",
      schoolRequestNote: "I would like to start a chapter.",
    }).success).toBe(true);
  });

  it("rejects oversized request bodies before provider work", async () => {
    const response = await POST(new Request("https://futureofstem.test/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", "content-length": "20000", "x-forwarded-for": "192.0.2.10" },
      body: "{}",
    }));

    expect(response.status).toBe(413);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("never caches configuration status", () => {
    expect(GET().headers.get("cache-control")).toBe("no-store");
  });

  it("maps every API failure mode to actionable browser recovery", () => {
    const fallback = "Copy the request text and send it another way.";
    expect(contactFailureRecovery({ ok: false, mode: "invalid", error: "Invalid" }, fallback))
      .toMatchObject({ mode: "invalid", state: "failed", message: expect.stringMatching(/highlighted fields.*not sent/i) });
    expect(contactFailureRecovery({ ok: false, mode: "too_large", error: "Large" }, fallback))
      .toMatchObject({ mode: "too_large", message: expect.stringMatching(/shorten the message/i) });
    expect(contactFailureRecovery({ ok: false, mode: "rate_limited", error: "Limited", retryAfterSeconds: 61 }, fallback))
      .toMatchObject({ mode: "rate_limited", message: expect.stringMatching(/about 2 minutes.*not sent/i) });
    expect(contactFailureRecovery({ ok: false, mode: "unavailable", error: "Unavailable" }, fallback))
      .toMatchObject({ mode: "unavailable", state: "needs_setup", message: expect.stringMatching(/direct sending is unavailable.*copy the request/i) });
    expect(contactFailureRecovery({ ok: false, mode: "send_failed", error: "Failed" }, fallback))
      .toMatchObject({ mode: "send_failed", state: "failed", message: expect.stringMatching(/message was not sent.*copy the request/i) });
  });
});
