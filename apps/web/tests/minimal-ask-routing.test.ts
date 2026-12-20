import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";
import { schoolMajorDirectoryBySchool } from "@/content/school-major-directory";
import { buildClemsonAskSubject, buildClemsonAskText, buildQuestionTitle, createAskRequestId } from "@/lib/public-site/ask-routing";

describe("minimal Clemson Ask email contract", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.RESEND_API_KEY;
    delete process.env.FOS_FROM_EMAIL;
    delete process.env.FOSCLEMSONEMAIL;
  });

  it("generates stable ASK request IDs", () => {
    for (let index = 0; index < 50; index += 1) expect(createAskRequestId()).toMatch(/^ASK-[A-HJ-NP-Z2-9]{4}$/);
  });

  it("creates a Gmail-filterable subject for every canonical Clemson STEM major", () => {
    expect(schoolMajorDirectoryBySchool.clemson).toHaveLength(39);
    for (const major of schoolMajorDirectoryBySchool.clemson) {
      expect(buildClemsonAskSubject({
        answerAreaId: major.id,
        answerAreaLabel: "Spoofed label",
        canonicalAnswerAreaLabel: major.officialName,
        requestId: "ASK-7Q2M",
        question: "Question\r\nBcc: injected@example.com",
      })).toBe(`[${major.officialName}] Question · ASK-7Q2M`);
    }
  });

  it("uses GENERAL for General and safely builds a 56-character preview", () => {
    expect(buildClemsonAskSubject({
      answerAreaId: "general",
      requestId: "ASK-7Q2M",
      question: "\n  How do I choose a major?\nBcc: injected@example.com",
    })).toBe("[GENERAL] How do I choose a major? · ASK-7Q2M");
    expect(buildQuestionTitle("A".repeat(57))).toBe(`${"A".repeat(55)}…`);
    expect(buildQuestionTitle("A".repeat(57))).toHaveLength(56);
    expect(buildClemsonAskSubject({ requestId: "bad id", question: "\n \n" })).toBe("[GENERAL] Student question · ASK-BADID");
  });

  it("includes the full major, request, reply email, context, source, and question", () => {
    const text = buildClemsonAskText({ campusCode: "clemson", answerAreaId: "mechanical-engineering", answerAreaLabel: "Mechanical Engineering", canonicalAnswerAreaLabel: "Mechanical Engineering", requestId: "ASK-7Q2M", replyEmail: "student@example.com", name: "Alex", context: "ME 2010", sourcePath: "/ask?school=clemson", question: "How should I prepare?" });
    expect(text).toContain("Request ID: ASK-7Q2M");
    expect(text).toContain("Who should answer: Mechanical Engineering");
    expect(text).toContain("Student reply email: student@example.com");
    expect(text).toContain("Class / context: ME 2010");
    expect(text).toContain("Source page: /ask?school=clemson");
    expect(text).toContain("How should I prepare?");
    expect(text).toContain('Search subject:"[Mechanical Engineering]" to find this answer area, or subject:"· ASK-" for all Ask questions.');
  });

  it("selects FOSCLEMSONEMAIL, canonicalizes the major, and preserves Reply-To", async () => {
    process.env.RESEND_API_KEY = "test-key";
    process.env.FOS_FROM_EMAIL = "ask@futureofstem.org";
    process.env.FOSCLEMSONEMAIL = "clemson@futureofstem.org";
    const fetchMock = vi.fn(async () => Response.json({ id: "email_ask" }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await POST(new Request("https://futureofstem.test/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "mentor", campusCode: "clemson", answerAreaId: "mechanical-engineering", answerAreaLabel: "Spoofed major label", requestId: "ASK-7Q2M", replyEmail: "student@example.com", question: "How should I prepare?" }) }));
    expect(response.status).toBe(200);
    const options = (fetchMock.mock.calls as unknown as [string, RequestInit][])[0][1];
    const body = JSON.parse(String(options.body));
    expect(body).toMatchObject({ to: ["clemson@futureofstem.org"], cc: ["Nielsr@clemson.edu"], reply_to: ["student@example.com", "clemson@futureofstem.org"], subject: "[Mechanical Engineering] How should I prepare? · ASK-7Q2M" });
    expect(body.subject).not.toContain("Spoofed");
    expect(body.tags).toEqual(expect.arrayContaining([{ name: "campus", value: "clemson" }, { name: "answer_area", value: "mechanical-engineering" }]));
  });

  it("falls back to GENERAL when an answer-area ID is unknown", async () => {
    process.env.RESEND_API_KEY = "test-key";
    process.env.FOS_FROM_EMAIL = "ask@futureofstem.org";
    process.env.FOSCLEMSONEMAIL = "clemson@futureofstem.org";
    const fetchMock = vi.fn(async () => Response.json({ id: "email_unknown" }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(new Request("https://futureofstem.test/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        kind: "mentor",
        campusCode: "clemson",
        answerAreaId: "not-a-real-major",
        answerAreaLabel: "Mechanical Engineering",
        requestId: "ASK-U9X2",
        replyEmail: "student@example.com",
        question: "Where should this go?",
      }),
    }));

    expect(response.status).toBe(200);
    const options = (fetchMock.mock.calls as unknown as [string, RequestInit][])[0][1];
    const body = JSON.parse(String(options.body));
    expect(body.subject).toBe("[GENERAL] Where should this go? · ASK-U9X2");
    expect(body.subject).not.toContain("Mechanical Engineering");
  });
});
