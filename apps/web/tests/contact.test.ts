import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildEmail, contactPayloadSchema, type ContactPayload } from "@/lib/public-site/contact";
import { emailRule } from "@/components/forms/use-contact-form";
import { tidyEmail } from "@/lib/public-site/email";

vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), after: (run: () => void) => run() }));

const talk = { kind: "talk", name: "Ms. Test", email: "teacher@example.org", school: "Example High School, Greenville", note: "" };
const samples = {
  talk,
  chapter: { kind: "chapter", name: "Sam", email: "sam@example.edu", school: "Example College" },
  question: { kind: "question", email: "kid@example.com", question: "What is statics like?", major: "Civil Engineering" },
  feedback: { kind: "feedback", rating: 4, feedback: "", visit: "one" },
};
const parse = (value: unknown) => contactPayloadSchema.parse(value) as ContactPayload;

describe("the emails Niels gets", () => {
  it("puts everything the teacher typed in the talk request, with a reply ready to send", () => {
    const email = buildEmail(parse({ ...talk, note: "Two sections" }));
    expect(email.subject).toBe("Talk request: Example High School, Greenville");
    expect(email.replyTo).toBe("teacher@example.org");
    for (const part of ["Ms. Test", "teacher@example.org", "Example High School, Greenville", "Two sections", "Which days and class times could work?", "how many students", "TV or projector"]) {
      expect(email.text).toContain(part);
      expect(email.html).toContain(part);
    }
    expect(email.text).toContain("visit Example High School. Four quick questions");
    expect(email.text).toContain("Hi Ms. Test,");
    expect(buildEmail(parse({ ...talk, name: "Dana Rivera" })).text).toContain("Hi Dana,");
  });

  it("starts the subject with the college, and tells new chapters' teachers when visits start", () => {
    const lowell = buildEmail(parse({ ...talk, college: "umass-lowell" }));
    expect(lowell.subject).toBe("UMass Lowell talk request: Example High School, Greenville");
    expect(lowell.replyTo).toBe("teacher@example.org");
    expect(lowell.text).toContain("Closest college: UMass Lowell");
    expect(lowell.text).toContain("Our Lowell chapter starts its visits in spring 2027.");
    expect(lowell.html).toContain('<a href="mailto:teacher@example.org"');
    const clemson = buildEmail(parse({ ...talk, college: "clemson" }));
    expect(clemson.subject).toBe("Clemson talk request: Example High School, Greenville");
    expect(clemson.text).not.toContain("spring 2027");
    expect(buildEmail(parse({ ...talk, college: "none" })).text).toContain("Closest college: None of these");
    expect(buildEmail(parse(talk)).text).toContain("Closest college: Not picked");
    expect(contactPayloadSchema.safeParse({ ...talk, college: "penn-state" }).success).toBe(false);
  });

  it("doesn't promise a visit to a school that may be too far away", () => {
    const far = buildEmail(parse({ ...talk, college: "none" })).text;
    expect(far).toContain("How far are you from the closest one?");
    expect(far).not.toMatch(/Which days|set it up/);
    const near = buildEmail(parse({ ...talk, college: "clemson" })).text;
    expect(near).toContain("Three quick questions");
    expect(near).not.toContain("Which are you closest to");
    expect(buildEmail(parse(talk)).text).toContain("1. Which are you closest to: Clemson, MCPHS, UMass Lowell or CU Boulder?");
  });

  it("uses one email rule on the page and the server, and tidies what pasting adds", () => {
    const tidied = ["dana@school.org)", "(dana@school.org)", "dana@school.org/", "<dana@school.org>", "Dana Rivera <dana@school.org>", " dana@school.org ", "mailto:dana@school.org", "dana@school.org.", "dana@school.org,", "“dana@school.org”"];
    for (const typed of tidied) expect(tidyEmail(typed), typed).toBe("dana@school.org");
    const good = ["dana@school.org", "d.r+talks@k12.sc.us", "o'brien@school.org", "DANA@School.ORG", "dana_r@my-school.co.uk", "1234@school.edu", "d@x.io", "-dana@school.org"];
    const bad = ["dana", "dana@school", "dana@@school.org", "dana..r@school.org", ".dana@school.org", "dana.@school.org", "josé@school.org", "dana@school..org", "dana@school_one.org", "dana@-school.org", "dana@school.o", "a@b@c.org"];
    for (const email of [...good, ...bad]) {
      const ok = good.includes(email);
      expect(emailRule("empty")(tidyEmail(email)) === "", email).toBe(ok);
      expect(contactPayloadSchema.safeParse({ ...talk, email }).success, email).toBe(ok);
    }
  });

  it("says which college a question about a major came from", () => {
    const question = { kind: "question", email: "a@b.org", question: "What are the classes like?", major: "Nursing" };
    expect(buildEmail(parse({ ...question, college: "mcphs" })).text).toContain("Major: Nursing at MCPHS");
    expect(buildEmail(parse(question)).text).toContain("Major: Nursing\n");
  });

  it("drops half of a broken emoji instead of failing", () => {
    expect(buildEmail(parse({ ...talk, name: "Dana \ud83d" })).text).toContain("Name: Dana");
    expect(buildEmail(parse({ kind: "question", email: "a@b.org", question: `${"x".repeat(58)}🎉 and more` })).subject.isWellFormed()).toBe(true);
  });

  it("names each kind of message in the subject", () => {
    expect(buildEmail(parse(samples.chapter)).subject).toBe("Start a chapter: Example College");
    expect(buildEmail(parse(samples.question)).subject).toBe("Question: What is statics like?");
    expect(buildEmail(parse(samples.feedback)).subject).toBe("Talk feedback: mostly useful");
    expect(buildEmail(parse({ ...talk, corrects: "teachr@example.org" })).subject).toBe("Corrected: Talk request: Example High School, Greenville");
  });

  it("never replies to anonymous feedback", () => {
    expect(buildEmail(parse(samples.feedback)).replyTo).toBeUndefined();
  });

  it("keeps typed text out of the subject line's headers and the email's HTML", () => {
    const email = buildEmail(parse({ ...talk, school: "Example\r\nBcc: someone@example.com", name: '<img src=x onerror="alert(1)">' }));
    expect(email.subject).not.toMatch(/[\r\n]/);
    expect(email.html).not.toContain("<img");
    expect(email.html).toContain("&lt;img");
  });
});

describe("what the forms may send", () => {
  it("accepts each form and refuses anything missing or extra", () => {
    for (const sample of Object.values(samples)) expect(contactPayloadSchema.safeParse(sample).success).toBe(true);
    for (const wrong of [
      { ...talk, email: "teacher@" }, { ...talk, name: " " }, { ...talk, school: "" }, { ...talk, to: "someone@example.com" },
      { ...samples.question, question: "" }, { ...samples.feedback, rating: 6 }, { kind: "other" }, null,
    ]) expect(contactPayloadSchema.safeParse(wrong).success).toBe(false);
  });
});

describe("the form address", () => {
  const send = vi.fn<typeof fetch>();
  let route: typeof import("@/app/api/contact/route");
  const post = (body: unknown, headers: Record<string, string> = {}) => route.POST(new Request("https://futureofstem.site/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));
  const sentBody = (call = 0) => JSON.parse(send.mock.calls[call][1]!.body as string);
  const sentKey = (call = 0) => (send.mock.calls[call][1]!.headers as Record<string, string>)["Idempotency-Key"];

  beforeEach(async () => {
    vi.resetModules();
    delete (globalThis as { __fosContact?: unknown }).__fosContact;
    vi.stubGlobal("fetch", send);
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("FOS_FROM_EMAIL", "");
    vi.stubEnv("FOS_SHEET_URL", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
    send.mockReset().mockImplementation(async () => Response.json({ id: "1" }));
    route = await import("@/app/api/contact/route");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("sends every form to Niels only", async () => {
    for (const sample of Object.values(samples)) expect((await post(sample)).status).toBe(200);
    expect(send).toHaveBeenCalledTimes(4);
    for (let call = 0; call < 4; call += 1) {
      expect(send.mock.calls[call][0]).toBe("https://api.resend.com/emails");
      expect(sentBody(call).to).toEqual(["nielsr@clemson.edu"]);
      expect(sentBody(call)).not.toHaveProperty("cc");
    }
    expect(sentBody(0).reply_to).toBe("teacher@example.org");
    expect(sentBody(0).from).toBe("Future of STEM <onboarding@resend.dev>");
  });

  it("uses the club's own sender once it's set", async () => {
    vi.stubEnv("FOS_FROM_EMAIL", "Future of STEM <hello@futureofstem.site>");
    await post(talk);
    expect(sentBody().from).toBe("Future of STEM <hello@futureofstem.site>");
  });

  it("never says sent when it wasn't", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect(await (await post(talk)).json()).toMatchObject({ ok: false, mode: "unavailable" });
    expect(send).not.toHaveBeenCalled();
    vi.stubEnv("RESEND_API_KEY", "test-key");
    send.mockImplementationOnce(async () => Response.json({ message: "Domain is not verified" }, { status: 403 }));
    expect(await (await post(talk)).json()).toMatchObject({ ok: false, mode: "send_failed" });
    send.mockImplementationOnce(async () => { throw new TypeError("offline"); });
    expect((await post(talk)).status).toBe(502);
  });

  it("treats a second press as the same email and an edit as a new one", async () => {
    await post(talk);
    await post(talk);
    await post({ ...talk, email: "teacher2@example.org", corrects: talk.email });
    expect(sentKey(1)).toBe(sentKey(0));
    expect(sentKey(2)).not.toBe(sentKey(0));
  });

  it("keeps two students' matching feedback apart", async () => {
    await post(samples.feedback);
    await post({ ...samples.feedback, visit: "two" });
    expect(sentKey(1)).not.toBe(sentKey(0));
  });

  it("lets a whole class send feedback from one network, and stops a flood", async () => {
    for (let student = 0; student < 35; student += 1) expect((await post({ ...samples.feedback, visit: String(student) }, { "x-forwarded-for": "203.0.113.5" })).status).toBe(200);
    for (let count = 0; count < 20; count += 1) await post({ ...talk, note: String(count) }, { "x-forwarded-for": "203.0.113.5" });
    const stopped = await post(talk, { "x-forwarded-for": "203.0.113.5" });
    expect(stopped.status).toBe(429);
    expect(Number(stopped.headers.get("Retry-After"))).toBeGreaterThan(0);
    expect((await post(talk, { "x-forwarded-for": "203.0.113.6" })).status).toBe(200);
  });

  it("drops robots and other sites quietly", async () => {
    expect(await (await post({ ...talk, website: "http://spam.example" })).json()).toEqual({ ok: true, mode: "ignored" });
    expect((await post(talk, { Origin: "https://evil.example", "Sec-Fetch-Site": "cross-site" })).status).toBe(403);
    expect((await post(talk, { "Content-Type": "text/plain" })).status).toBe(415);
    expect((await post("{")).status).toBe(400);
    expect((await post({ ...talk, note: "a".repeat(20_000) })).status).toBe(413);
    expect(send).not.toHaveBeenCalled();
  });

  it("keeps what people typed out of the logs", async () => {
    send.mockImplementationOnce(async () => Response.json({ message: "teacher@example.org was refused" }, { status: 422 }));
    await post(talk);
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toMatch(/teacher|Example High/);
  });

  it("adds talk and chapter requests to the sheet when one is set, even if the email failed", async () => {
    vi.stubEnv("FOS_SHEET_URL", "https://script.google.com/macros/s/test/exec");
    await post(talk);
    await post(samples.question);
    const sheet = send.mock.calls.filter(([url]) => String(url).startsWith("https://script.google.com/"));
    expect(sheet).toHaveLength(1);
    expect(JSON.parse(sheet[0][1]!.body as string)).toMatchObject({ type: "Talk request", school: talk.school, emailStatus: "sent" });
  });

  it("reports whether email is switched on without sending", async () => {
    expect(await route.GET().json()).toEqual({ ok: true, available: true });
    vi.stubEnv("RESEND_API_KEY", "");
    expect(await route.GET().json()).toEqual({ ok: true, available: false });
    expect(send).not.toHaveBeenCalled();
  });
});
