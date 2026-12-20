import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";
import { CHAPTER_REQUEST_RECIPIENTS } from "@/lib/public-site/chapters";

function contactRequest(body: unknown, address: string) {
  return new Request("https://futureofstem.test/api/contact", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": address,
    },
    body: JSON.stringify(body),
  });
}

function configureExistingEmail() {
  process.env.RESEND_API_KEY = "existing-test-key";
  process.env.FOS_FROM_EMAIL = "Future of STEM <existing-sender@example.com>";
  process.env.FOSCLEMSONEMAIL = "clemson-existing@example.com";
  process.env.FOS_MENTOR_EMAIL = "mentor-existing@example.com";
}

describe("existing contact email regression contract", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete process.env.RESEND_API_KEY;
    delete process.env.FOS_FROM_EMAIL;
    delete process.env.FOSCLEMSONEMAIL;
    delete process.env.FOS_MENTOR_EMAIL;
    delete process.env.NEXT_PUBLIC_FOS_MENTOR_EMAIL;
  });

  it("preserves the existing mentor recipient, subject, body, Reply-To, and tags", async () => {
    configureExistingEmail();
    const fetchMock = vi.fn(async () => Response.json({ id: "email_mentor" }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(contactRequest({
      kind: "mentor",
      schoolName: "Example University",
      schoolLabel: "Example University",
      track: "Math",
      questionType: "How to prepare",
      urgency: "This week",
      name: "Student",
      replyEmail: "student@example.edu",
      course: "MATH 1010",
      deadline: "Friday",
      question: "How should I prepare?",
      tried: "Reviewed the study guide.",
      sourcePath: "/ask",
    }, "192.0.2.81"));

    expect(response.status).toBe(200);
    const options = (fetchMock.mock.calls as unknown as [string, RequestInit][])[0][1];
    const body = JSON.parse(String(options.body));
    expect(body).toMatchObject({
      from: "Future of STEM <existing-sender@example.com>",
      to: ["mentor-existing@example.com"],
      subject: "[FOS-ASK] Example University · Math: How to prepare - MATH 1010",
      reply_to: "student@example.edu",
    });
    expect(body.text).toBe([
      "Future of STEM question",
      "",
      "School: Example University",
      "Track: Math",
      "Question type: How to prepare",
      "Urgency: This week",
      "Name: Student",
      "Reply email: student@example.edu",
      "Course / professor / major: MATH 1010",
      "Deadline: Friday",
      "Source page: /ask",
      "",
      "Question:",
      "How should I prepare?",
      "",
      "What the student already tried / context:",
      "Reviewed the study guide.",
    ].join("\n"));
    expect(body.html).toContain("<pre");
    expect(body.tags).toEqual([
      { name: "kind", value: "mentor" },
      { name: "school", value: "example_university" },
      { name: "track", value: "math" },
    ]);
  });

  it("preserves the existing school-request recipient, subject, body, Reply-To, and tags", async () => {
    configureExistingEmail();
    const fetchMock = vi.fn(async () => Response.json({ id: "email_school" }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(contactRequest({
      kind: "school_request",
      schoolName: "Example University",
      name: "Student",
      replyEmail: "student@example.edu",
      schoolRequestNote: "Please add our school.",
      sourcePath: "/ask",
    }, "192.0.2.82"));

    expect(response.status).toBe(200);
    const options = (fetchMock.mock.calls as unknown as [string, RequestInit][])[0][1];
    const body = JSON.parse(String(options.body));
    expect(body).toMatchObject({
      from: "Future of STEM <existing-sender@example.com>",
      to: [...CHAPTER_REQUEST_RECIPIENTS],
      subject: "[Future of STEM] Chapter request - Example University",
      reply_to: "student@example.edu",
    });
    expect(body.text).toBe([
      "Future of STEM chapter request",
      "",
      "College: Example University",
      "Student: Student",
      "Reply email: student@example.edu",
      "Source page: /ask",
      "",
      "Please add our school.",
      "",
      "Reply to this student to talk it through.",
    ].join("\n"));
    expect(body.html).toContain("<pre");
    expect(body.tags).toEqual([
      { name: "kind", value: "school_request" },
      { name: "school", value: "example_university" },
      { name: "track", value: "general_stem" },
    ]);
  });
});
