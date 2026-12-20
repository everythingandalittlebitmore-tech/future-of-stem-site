import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/contact/route";
import { contactPayloadSchema } from "@/lib/public-site/contact";
import {
  buildReviewHtml,
  buildReviewSubject,
  buildReviewText,
  createReviewRequestId,
  reviewRatingLabels,
  type ReviewRating,
} from "@/lib/public-site/review-routing";

const validSubmissionToken = "6f1c8e72-3c94-4a78-9c32-6b9f0d5e2a41";

function reviewRequest(body: unknown, address: string, headers: Record<string, string> = {}) {
  return new Request("https://futureofstem.test/api/contact", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": address,
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

function configureContactEmail() {
  process.env.RESEND_API_KEY = "test-key";
  process.env.FOS_FROM_EMAIL = "Future of STEM <ask@futureofstem.site>";
  process.env.FOSCLEMSONEMAIL = "fosclemsonask@gmail.com";
}

describe("presentation feedback email contract", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete process.env.RESEND_API_KEY;
    delete process.env.FOS_FROM_EMAIL;
    delete process.env.FOSCLEMSONEMAIL;
    delete process.env.FOS_MENTOR_EMAIL;
    delete process.env.NEXT_PUBLIC_FOS_MENTOR_EMAIL;
  });

  it("accepts a rating and high-entropy submission token without comments or a reply email", () => {
    expect(contactPayloadSchema.safeParse({
      kind: "review",
      rating: 3,
      submissionToken: validSubmissionToken,
    }).success).toBe(true);
  });

  it("rejects missing, fractional, out-of-range, and non-numeric ratings", () => {
    expect(contactPayloadSchema.safeParse({ kind: "review", submissionToken: validSubmissionToken }).success).toBe(false);
    expect(contactPayloadSchema.safeParse({ kind: "review", rating: 3.5, submissionToken: validSubmissionToken }).success).toBe(false);
    expect(contactPayloadSchema.safeParse({ kind: "review", rating: 0, submissionToken: validSubmissionToken }).success).toBe(false);
    expect(contactPayloadSchema.safeParse({ kind: "review", rating: 6, submissionToken: validSubmissionToken }).success).toBe(false);
    expect(contactPayloadSchema.safeParse({ kind: "review", rating: "5", submissionToken: validSubmissionToken }).success).toBe(false);
  });

  it("requires a version-4 UUID submission token for Reviews", () => {
    expect(contactPayloadSchema.safeParse({ kind: "review", rating: 3 }).success).toBe(false);
    expect(contactPayloadSchema.safeParse({
      kind: "review",
      rating: 3,
      submissionToken: "00000000-0000-0000-0000-000000000000",
    }).success).toBe(false);
    expect(contactPayloadSchema.safeParse({
      kind: "review",
      rating: 3,
      submissionToken: "6f1c8e72-3c94-1a78-9c32-6b9f0d5e2a41",
    }).success).toBe(false);
  });

  it("validates optional Review fields when they are supplied", () => {
    expect(contactPayloadSchema.safeParse({ kind: "review", rating: 3, submissionToken: validSubmissionToken, replyEmail: "not-an-email" }).success).toBe(false);
    expect(contactPayloadSchema.safeParse({ kind: "review", rating: 3, submissionToken: validSubmissionToken, feedback: "x".repeat(4001) }).success).toBe(false);
    expect(contactPayloadSchema.safeParse({ kind: "review", rating: 3, submissionToken: validSubmissionToken, sourcePath: "x".repeat(201) }).success).toBe(false);
  });

  it("generates compact Review IDs and stable header-safe subjects for all ratings", () => {
    for (let index = 0; index < 30; index += 1) {
      expect(createReviewRequestId()).toMatch(/^REV-[A-HJ-NP-Z2-9]{4}$/);
    }

    for (const rating of [1, 2, 3, 4, 5] as ReviewRating[]) {
      const subject = buildReviewSubject({
        rating,
        requestId: "REV-7Q2M",
        feedback: "Great examples\r\nBcc: injected@example.com",
      });
      expect(subject).toBe(`[REVIEW] ${rating}/5 ${reviewRatingLabels[rating]} · REV-7Q2M`);
      expect(subject).not.toMatch(/[\r\n]/);
      expect(subject).not.toContain("Great examples");
    }
  });

  it("renders complete escaped HTML and matching plain text", () => {
    const input = {
      rating: 5 as const,
      feedback: "Clear examples <script>alert('x')</script>\nMore time for questions.",
      replyEmail: "student@example.edu",
      requestId: "REV-9ABC",
      sourcePath: "/ask?school=clemson&mode=review",
      receivedAt: "2026-08-31T14:00:00.000Z",
    };
    const text = buildReviewText(input);
    const html = buildReviewHtml(input);

    expect(text).toContain("Rating: 5/5 - Extremely helpful");
    expect(text).toContain("Request ID: REV-9ABC");
    expect(text).toContain("Received: 2026-08-31T14:00:00.000Z");
    expect(text).toContain(input.feedback);
    expect(html).toContain("Presentation feedback");
    expect(html).toContain("5/5 — Extremely helpful");
    expect(html).toContain("REV-9ABC");
    expect(html).toContain("2026-08-31T14:00:00.000Z");
    expect(html).toContain("&lt;script&gt;alert(&#039;x&#039;)&lt;/script&gt;<br>More time for questions.");
    expect(html).not.toContain("<script>");
  });

  it("sends a rating-only Review through the existing Clemson Resend configuration without Reply-To", async () => {
    configureContactEmail();
    const fetchMock = vi.fn(async () => Response.json({ id: "email_review" }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(reviewRequest({
      kind: "review",
      campusCode: "clemson",
      rating: 4,
      requestId: "REV-7Q2M",
      submissionToken: validSubmissionToken,
      sourcePath: "/ask?school=clemson&mode=review",
    }, "192.0.2.71"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true, mode: "sent" });
    expect(fetchMock).toHaveBeenCalledOnce();
    const options = (fetchMock.mock.calls as unknown as [string, RequestInit][])[0][1];
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.resend.com/emails",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer test-key",
          "Idempotency-Key": `fos-review-${validSubmissionToken}`,
        }),
      }),
    );
    const body = JSON.parse(String(options.body));
    expect(body).toMatchObject({
      from: "Future of STEM <ask@futureofstem.site>",
      to: ["fosclemsonask@gmail.com"],
      subject: "[REVIEW] 4/5 Very helpful · REV-7Q2M",
    });
    expect(body).not.toHaveProperty("reply_to");
    expect(body.text).toContain("Rating: 4/5 - Very helpful");
    expect(body.text).toContain("Request ID: REV-7Q2M");
    expect(body.html).toContain("Presentation feedback");
    expect(body.tags).toEqual([
      { name: "kind", value: "review" },
      { name: "campus", value: "clemson" },
      { name: "rating", value: "4" },
    ]);
  });

  it("generates a REV ID and sets Reply-To only when the reviewer supplies an email", async () => {
    configureContactEmail();
    const fetchMock = vi.fn(async () => Response.json({ id: "email_review_reply" }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(reviewRequest({
      kind: "review",
      rating: 5,
      feedback: "The examples made majors clear.",
      replyEmail: "student@example.edu",
      submissionToken: "78ca9b13-645e-4d6a-a4e2-76db0ef6c912",
      sourcePath: "/ask?school=clemson&mode=review",
    }, "192.0.2.72"));

    expect(response.status).toBe(200);
    const options = (fetchMock.mock.calls as unknown as [string, RequestInit][])[0][1];
    const body = JSON.parse(String(options.body));
    expect(body.reply_to).toBe("student@example.edu");
    expect(body.subject).toMatch(/^\[REVIEW\] 5\/5 Extremely helpful · REV-[A-HJ-NP-Z2-9]{4}$/);
    const requestId = body.subject.match(/(REV-[A-HJ-NP-Z2-9]{4})$/)?.[1];
    expect(requestId).toBeTruthy();
    expect(body.text).toContain(`Request ID: ${requestId}`);
    expect(body.html).toContain(String(requestId));
    expect(body.text).toContain("The examples made majors clear.");
    expect(body.html).toContain("The examples made majors clear.");
  });

  it("does not report success when Resend rejects a Review", async () => {
    configureContactEmail();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const fetchMock = vi.fn(async () => Response.json({ message: "rejected" }, { status: 422 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(reviewRequest({
      kind: "review",
      rating: 2,
      feedback: "Please slow down on the examples.",
      submissionToken: "0d9ab51c-8dc0-4ea5-98f6-cf74973b2b34",
    }, "192.0.2.73"));

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toMatchObject({ ok: false, mode: "send_failed" });
    expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('"status":422'));
  });

  it("rejects invalid Review requests before contacting Resend", async () => {
    configureContactEmail();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(reviewRequest({
      kind: "review",
      rating: 8,
      feedback: "Invalid",
      submissionToken: "f3a6b910-554a-4f4f-b5f1-c61f1887ba3d",
    }, "192.0.2.74"));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ ok: false, mode: "invalid" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("preserves existing honeypot and origin protections for Reviews", async () => {
    configureContactEmail();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const ignored = await POST(reviewRequest({
      kind: "review",
      rating: 5,
      website: "https://spam.example",
      submissionToken: "c58a91fd-bdc9-4d91-ace9-67f8e707c45a",
    }, "192.0.2.75"));
    expect(ignored.status).toBe(200);
    await expect(ignored.json()).resolves.toEqual({ ok: true, mode: "ignored" });

    const blocked = await POST(reviewRequest({
      kind: "review",
      rating: 5,
      submissionToken: "2ac1e8d3-93d5-477f-b4ce-64d676b6012b",
    }, "192.0.2.76", { origin: "https://attacker.example" }));
    expect(blocked.status).toBe(403);
    await expect(blocked.json()).resolves.toMatchObject({ ok: false, mode: "invalid" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports Review readiness separately while keeping general contact availability compatible", async () => {
    process.env.RESEND_API_KEY = "test-key";
    process.env.FOS_FROM_EMAIL = "Future of STEM <ask@futureofstem.site>";
    process.env.FOS_MENTOR_EMAIL = "mentor@futureofstem.site";

    await expect((await GET()).json()).resolves.toEqual({
      ok: true,
      available: true,
      reviewAvailable: false,
    });

    process.env.FOSCLEMSONEMAIL = "fosclemsonask@gmail.com";
    await expect((await GET()).json()).resolves.toEqual({
      ok: true,
      available: true,
      reviewAvailable: true,
    });
  });

  it("fails Review delivery closed when the Clemson inbox is missing", async () => {
    process.env.RESEND_API_KEY = "test-key";
    process.env.FOS_FROM_EMAIL = "Future of STEM <ask@futureofstem.site>";
    process.env.FOS_MENTOR_EMAIL = "mentor@futureofstem.site";
    process.env.NEXT_PUBLIC_FOS_MENTOR_EMAIL = "public-mentor@futureofstem.site";
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(reviewRequest({
      kind: "review",
      rating: 5,
      submissionToken: "24da1ca9-e231-4f68-a59d-df2bc1c6cbba",
    }, "192.0.2.77"));

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({ ok: false, mode: "unavailable" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
