import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";
import {
  askRouteOptions,
  buildClemsonAskSubject,
  buildClemsonAskText,
  buildSubjectNote,
  normalizeAskQuestionCode,
  normalizeAskRouteCode,
  normalizeAskUrgencyCode,
  routeCodeForMajor,
} from "@/lib/public-site/ask-routing";

describe("Clemson Ask routing", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.RESEND_API_KEY;
    delete process.env.FOS_FROM_EMAIL;
    delete process.env.FOSCLEMSONEMAIL;
  });

  it("uses the concise GENERAL lane and keeps the request ID last", () => {
    const subject = buildClemsonAskSubject({
      requestId: "8K2Q",
      routeCode: "BIOENG",
      questionCode: "MAJOR_FIT",
      urgencyCode: "SOON",
      subjectNote: "pre-med path",
      question: "Is bioengineering good for pre-med?",
    });

    expect(subject).toBe("[GENERAL] Is bioengineering good for pre-med? · ASK-8K2Q");
  });

  it("falls back to general route/type and normal urgency when input is invalid", () => {
    expect(normalizeAskRouteCode("not a lane")).toBe("GENERAL");
    expect(normalizeAskQuestionCode("random")).toBe("GENERAL");
    expect(normalizeAskUrgencyCode("whenever")).toBe("NORMAL");
    expect(buildSubjectNote("This is a very long subject note that should be cut down before it hits the inbox")).toHaveLength(45);
    expect(buildClemsonAskSubject({ requestId: "bad id", routeCode: "nope", questionCode: "???", urgencyCode: "later", question: "" })).toBe(
      "[GENERAL] Student question · ASK-BADID",
    );
  });

  it("offers the clean 12-lane Ask selector and broad major fallbacks", () => {
    expect(askRouteOptions.map((option) => option.code)).toEqual([
      "GENERAL",
      "MATH",
      "PHYS",
      "CHEM",
      "BIO",
      "CS",
      "ENG",
      "MECH",
      "BIOENG",
      "ECE",
      "PREHEALTH",
      "RESEARCH",
    ]);
    expect(routeCodeForMajor("bioengineering")).toBe("BIOENG");
    expect(routeCodeForMajor("computer-science")).toBe("CS");
    expect(routeCodeForMajor("mechanical-engineering")).toBe("MECH");
    expect(routeCodeForMajor("electrical-engineering")).toBe("ECE");
    expect(routeCodeForMajor("civil-engineering")).toBe("ENG");
    expect(routeCodeForMajor("biological-sciences")).toBe("BIO");
    expect(routeCodeForMajor("mathematical-sciences")).toBe("MATH");
  });

  it("includes urgency, subject note, and the exact Gmail search instruction in the body", () => {
    const body = buildClemsonAskText({
      requestId: "M7XA",
      routeCode: "MATH",
      questionCode: "EXAM",
      urgencyCode: "URGENT",
      subjectNote: "quiz tomorrow",
      replyEmail: "student@example.com",
      question: "How do I study?",
    });

    expect(body).toContain("Route: MATH - Math");
    expect(body).toContain("Urgency: URGENT - Urgent");
    expect(body).toContain("Subject note: quiz tomorrow");
    expect(body).toContain('Members responsible for this lane can find it by searching subject:"[GENERAL]", or subject:"· ASK-" for all Ask questions.');
  });

  it("rejects Clemson Ask submissions without reply email or question", async () => {
    const response = await POST(
      new Request("https://futureofstem.test/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "mentor", routeCode: "MATH", questionCode: "EXAM", question: "" }),
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ ok: false, mode: "invalid" });
  });

  it("sends Clemson Ask email to FOSCLEMSONEMAIL with an assigned CC and both reply destinations", async () => {
    process.env.RESEND_API_KEY = "test-key";
    process.env.FOS_FROM_EMAIL = "ask@futureofstem.org";
    process.env.FOSCLEMSONEMAIL = "clemson@futureofstem.org";
    const fetchMock = vi.fn(async () => Response.json({ id: "email_123" }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      new Request("https://futureofstem.test/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "mentor",
          routeCode: "CS",
          questionCode: "FIRST_YEAR",
          urgencyCode: "SOON",
          subjectNote: "first semester",
          requestId: "4P91",
          replyEmail: "student@example.com",
          question: "What should I know before first-year CS?",
        }),
      }),
    );

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.resend.com/emails",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer test-key", "Idempotency-Key": "fos-contact-4P91" }),
        body: expect.any(String),
      }),
    );
    const fetchOptions = (fetchMock.mock.calls as unknown as [string, RequestInit][])[0]?.[1];
    expect(fetchOptions?.body).toEqual(expect.any(String));
    const body = JSON.parse(String(fetchOptions?.body));
    expect(body).toMatchObject({
      from: "ask@futureofstem.org",
      to: ["clemson@futureofstem.org"],
      cc: ["Nielsr@clemson.edu"],
      reply_to: ["student@example.com", "clemson@futureofstem.org"],
      subject: "[GENERAL] What should I know before first-year CS? · ASK-4P91",
    });
    expect(body.tags).toEqual(
      expect.arrayContaining([
        { name: "kind", value: "ask" },
        { name: "campus", value: "clemson" },
        { name: "answer_area", value: "general" },
      ]),
    );
  });
});
