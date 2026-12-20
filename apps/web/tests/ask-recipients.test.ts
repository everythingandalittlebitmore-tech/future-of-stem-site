import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";
import { schoolMajorDirectoryBySchool } from "@/content/school-major-directory";
import * as routing from "@/lib/public-site/ask-recipients";

let sequence = 0;
const inbox = "fos-inbox@example.com";
const asker = "asker@example.com";
const cc = "Nielsr@clemson.edu";
const majors = schoolMajorDirectoryBySchool.clemson;
const areas = [{ id: "general", officialName: "General / Not sure" }, ...majors];
function request(overrides: Record<string, unknown> = {}) {
  return new Request("https://futureofstem.test/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": "192.0.2." + (++sequence) },
    body: JSON.stringify({ kind: "mentor", campusCode: "clemson", answerAreaId: "mechanical-engineering", replyEmail: asker, question: "Routing test question", requestId: "ASK-CC" + sequence, ...overrides }),
  });
}
function successfulProvider() {
  const mock = vi.fn<(url: string, options: RequestInit) => Promise<Response>>(async () => Response.json({ id: "test-email" }));
  vi.stubGlobal("fetch", mock);
  return mock;
}
beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("FOS_FROM_EMAIL", "Future of STEM <ask@futureofstem.site>");
  vi.stubEnv("FOSCLEMSONEMAIL", inbox);
  vi.stubEnv("FOS_MENTOR_EMAIL", "other-inbox@example.com");
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("independent Clemson CC assignments", () => {
  it("covers all 39 canonical majors plus General with valid assignments", () => {
    expect(majors).toHaveLength(39);
    expect(Object.keys(routing.clemsonAskAssignments).sort()).toEqual(areas.map((area) => area.id).sort());
    expect(() => routing.validateAskAssignments(routing.clemsonAskAssignments)).not.toThrow();
  });

  it.each(areas)("sends $officialName to FOS with its own CC and both reply destinations", async (area) => {
    const provider = successfulProvider();
    const response = await POST(request({ answerAreaId: area.id, answerAreaLabel: "Spoofed label" }));
    expect(response.status).toBe(200);
    const email = JSON.parse(String(provider.mock.calls[0][1].body));
    expect(email).toMatchObject({ to: [inbox], cc: [cc], reply_to: [asker, inbox] });
    expect(email.subject.startsWith("[" + (area.id === "general" ? "GENERAL" : area.officialName) + "]")).toBe(true);
    expect(email.text).toContain("Who should answer: " + area.officialName);
    expect(email.text).toContain("keep FOS included in follow-up replies");
    expect(email.html).toContain("Assigned responder (CC)");
    expect(email.text).not.toContain("Spoofed label");
  });

  it("changes only the selected major when one assignment is replaced", async () => {
    const table = { ...routing.clemsonAskAssignments, "biological-sciences": "new-responder@example.edu" };
    const original = routing.getClemsonAskRecipients;
    vi.spyOn(routing, "getClemsonAskRecipients").mockImplementation((to, reply, area) => original(to, reply, area, table));
    const provider = successfulProvider();
    for (const area of areas) {
      expect((await POST(request({ answerAreaId: area.id }))).status).toBe(200);
      const email = JSON.parse(String(provider.mock.calls.at(-1)![1].body));
      expect(email.cc).toEqual([area.id === "biological-sciences" ? "new-responder@example.edu" : cc]);
    }
  });

  it.each([undefined, "", "not-a-major", "__proto__", "constructor"])("routes missing or unknown ID %s to General", async (id) => {
    const provider = successfulProvider();
    expect((await POST(request({ answerAreaId: id }))).status).toBe(200);
    const email = JSON.parse(String(provider.mock.calls[0][1].body));
    expect(email.subject).toMatch(/^\[GENERAL\]/);
    expect(email.cc).toEqual([cc]);
    expect(email.tags).toContainEqual({ name: "answer_area", value: "general" });
  });

  it("rejects caller-supplied recipient overrides", async () => {
    const provider = successfulProvider();
    const response = await POST(request({ to: "attacker@example.com", cc: "attacker@example.com", bcc: "attacker@example.com", reply_to: "attacker@example.com", assignedEmail: "attacker@example.com" }));
    expect(response.status).toBe(400);
    expect(provider).not.toHaveBeenCalled();
  });

  it("normalizes the selected major identifier", async () => {
    const provider = successfulProvider();
    expect((await POST(request({ answerAreaId: " MECHANICAL-ENGINEERING " }))).status).toBe(200);
    const email = JSON.parse(String(provider.mock.calls[0][1].body));
    expect(email).toMatchObject({ to: [inbox], cc: [cc], reply_to: [asker, inbox] });
    expect(email.subject.startsWith("[Mechanical Engineering]")).toBe(true);
  });

  it("deduplicates the FOS recipient and reply addresses regardless of case", async () => {
    vi.stubEnv("FOSCLEMSONEMAIL", "nielsr@clemson.edu");
    const provider = successfulProvider();
    expect((await POST(request({ replyEmail: cc }))).status).toBe(200);
    const email = JSON.parse(String(provider.mock.calls[0][1].body));
    expect(email.to).toEqual(["nielsr@clemson.edu"]);
    expect(email.cc).toBeUndefined();
    expect(email.reply_to).toEqual([cc]);
  });

  it("rejects missing, extra, and invalid assignment entries", () => {
    const missing = { ...routing.clemsonAskAssignments };
    delete missing.general;
    for (const table of [missing, { ...routing.clemsonAskAssignments, other: cc }, { ...routing.clemsonAskAssignments, general: "bad address" }, { ...routing.clemsonAskAssignments, general: "valid@example.com\r\nBcc: attacker@example.com" }]) {
      expect(() => routing.validateAskAssignments(table)).toThrow();
    }
  });

  it("returns unavailable without sending when assignment configuration fails", async () => {
    const provider = successfulProvider();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(routing, "getClemsonAskRecipients").mockImplementation(() => { throw new Error("Invalid assignment"); });
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ ok: false, mode: "unavailable" });
    expect(provider).not.toHaveBeenCalled();
  });

  it("rejects an invalid central inbox without sending", async () => {
    vi.stubEnv("FOSCLEMSONEMAIL", "not-an-email");
    const provider = successfulProvider();
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await POST(request())).status).toBe(503);
    expect(provider).not.toHaveBeenCalled();
  });

  it("does not add CCs or change Reply-To for non-Clemson questions or chapter forms", async () => {
    const provider = successfulProvider();
    for (const overrides of [{ campusCode: "penn-state" }, { kind: "school_request", schoolName: "Test School", name: "Test", schoolRequestNote: "Please contact us" }]) {
      expect((await POST(request(overrides))).status).toBe(200);
      const email = JSON.parse(String(provider.mock.calls.at(-1)![1].body));
      expect(email.cc).toBeUndefined();
      expect(email.reply_to).toBe(asker);
    }
  });

  it("leaves Presentation Feedback routing unchanged", async () => {
    const provider = successfulProvider();
    expect((await POST(request({ kind: "review", rating: 5, feedback: "Test feedback", replyEmail: "", submissionToken: "00000000-0000-4000-8000-000000000001" }))).status).toBe(200);
    const email = JSON.parse(String(provider.mock.calls[0][1].body));
    expect(email.to).toEqual([inbox]);
    expect(email.cc).toBeUndefined();
    expect(email.reply_to).toBeUndefined();
  });

  it("does not report success after a provider rejection", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "Rejected" }, { status: 422 })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await POST(request());
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ ok: false, mode: "send_failed" });
  });

  it.each([
    ["You can only send testing emails to your own email address (private@example.com).", "test_recipient_restriction"],
    ["The futureofstem.site domain is not verified.", "sender_domain_unverified"],
    ["Some other rejection containing private information", "provider_rejected"],
  ])("records a safe diagnosis for %s", async (message, expected) => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ message }, { status: 403 })));
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await POST(request());
    expect(response.status).toBe(502);
    const log = JSON.parse(errorLog.mock.calls[0][0]);
    expect(log.providerFailure).toBe(expected);
    expect(errorLog.mock.calls[0][0]).not.toContain(message);
  });

  it("times out a stalled provider and reports failure", async () => {
    vi.useFakeTimers();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn((_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
    })));
    const pending = POST(request());
    await vi.advanceTimersByTimeAsync(8100);
    const response = await pending;
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ ok: false, mode: "send_failed" });
  });
});
