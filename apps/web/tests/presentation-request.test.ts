import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";
import { chapters, getChapter } from "@/lib/public-site/chapters";
import { contactPayloadSchema } from "@/lib/public-site/contact";
import { presentationHref } from "@/components/public-site/presentation-action";

function request(body: unknown, address: string) {
  return new Request("https://futureofstem.test/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": address },
    body: JSON.stringify(body),
  });
}

const valid = {
  kind: "presentation_request",
  campusCode: "mcphs",
  schoolName: "Example High School, Boston",
  name: "Ms. Example",
  replyEmail: "teacher@example.org",
  grades: "11, 12",
  groupSize: "One class",
  visitDates: "Any Tuesday in March",
  visitNotes: "Check in at the main office.",
  sourcePath: "/presentations",
};

describe("presentation requests", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete process.env.RESEND_API_KEY;
    delete process.env.FOS_FROM_EMAIL;
  });

  it("requires a real chapter, a school, a name and a reply email", () => {
    expect(contactPayloadSchema.safeParse(valid).success).toBe(true);
    expect(contactPayloadSchema.safeParse({ ...valid, campusCode: "penn-state" }).success).toBe(false);
    expect(contactPayloadSchema.safeParse({ ...valid, schoolName: "" }).success).toBe(false);
    expect(contactPayloadSchema.safeParse({ ...valid, name: "" }).success).toBe(false);
    expect(contactPayloadSchema.safeParse({ ...valid, replyEmail: "" }).success).toBe(false);
  });

  it("sends to every address in the chapter's presentation list, with the teacher as Reply-To", async () => {
    process.env.RESEND_API_KEY = "test-key";
    process.env.FOS_FROM_EMAIL = "Future of STEM <sender@example.com>";
    const fetchMock = vi.fn(async () => Response.json({ id: "email_presentation" }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(request(valid, "192.0.2.140"));
    expect(response.status).toBe(200);
    const body = JSON.parse(String((fetchMock.mock.calls as unknown as [string, RequestInit][])[0][1].body));
    expect(body.to).toEqual(getChapter("mcphs").recipients.presentations);
    expect(body.reply_to).toBe("teacher@example.org");
    expect(body.subject).toBe("[Future of STEM] Presentation request - Example High School, Boston (MCPHS Boston chapter)");
    expect(body.text).toContain("Dates or weeks that work: Any Tuesday in March");
    expect(body.text).toContain("Nothing is booked yet.");
  });

  it("reports unavailable, without sending, when email isn't configured", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const response = await POST(request(valid, "192.0.2.141"));
    expect(response.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("drafts emails addressed to each chapter's recipients", () => {
    for (const chapter of chapters) {
      const href = presentationHref(chapter.id);
      expect(href.startsWith(`mailto:${chapter.recipients.presentations.join(",")}?`)).toBe(true);
      expect(decodeURIComponent(href)).toContain(`Future of STEM at ${chapter.name}`);
    }
  });
});
