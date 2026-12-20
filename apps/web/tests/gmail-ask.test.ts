import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { schoolMajorDirectoryBySchool } from "@/content/school-major-directory";
import { contactFailureRecovery } from "@/lib/public-site/contact";
const smtp = vi.hoisted(() => ({ sendMail: vi.fn(), close: vi.fn(), createTransport: vi.fn() }));
vi.mock("nodemailer", () => ({ default: { createTransport: smtp.createTransport } }));
let api: typeof import("@/app/api/contact/route");
let gmail: typeof import("@/lib/server/ask-gmail");
let routing: typeof import("@/lib/public-site/ask-recipients");
let sequence = 0;
const asker = "student@example.edu";
const inbox = "fosclemsonask@gmail.com";
const areas = [{ id: "general", officialName: "General / Not sure" }, ...schoolMajorDirectoryBySchool.clemson];
function request(extra: Record<string, unknown> = {}) {
  return new Request("https://futureofstem.test/api/contact", { method: "POST", headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100." + (++sequence) }, body: JSON.stringify({ kind: "mentor", campusCode: "clemson", answerAreaId: "mechanical-engineering", requestId: "ASK-G" + sequence, replyEmail: asker, question: "How do I choose my first engineering elective?", ...extra }) });
}
beforeEach(async () => {
  vi.resetModules(); vi.clearAllMocks();
  vi.stubEnv("FOS_ASK_TRANSPORT", "gmail"); vi.stubEnv("FOS_GMAIL_APP_PASSWORD", "abcd efgh ijkl mnop"); vi.stubEnv("FOSCLEMSONEMAIL", inbox);
  vi.stubEnv("RESEND_API_KEY", "resend-test"); vi.stubEnv("FOS_FROM_EMAIL", "Future of STEM <ask@mail.futureofstem.site>");
  smtp.createTransport.mockReturnValue({ sendMail: smtp.sendMail, close: smtp.close });
  smtp.sendMail.mockImplementation(async (mail: { envelope: { to: string[] } }) => ({ accepted: mail.envelope.to, rejected: [], messageId: "<smtp-test@gmail.com>" }));
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "resend-id" })));
  gmail = await import("@/lib/server/ask-gmail"); routing = await import("@/lib/public-site/ask-recipients"); api = await import("@/app/api/contact/route");
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("Clemson Ask Gmail routing", () => {
  it.each(areas)("delivers the exact To, CC and Reply-To for $officialName", async area => {
    const result = await api.POST(request({ answerAreaId: area.id })); expect(result.status).toBe(200);
    const mail = smtp.sendMail.mock.calls[0][0];
    expect(mail).toMatchObject({ from: { name: "Future of STEM", address: inbox }, to: [inbox], cc: ["Nielsr@clemson.edu"], replyTo: [asker, inbox], envelope: { from: inbox, to: [inbox, "Nielsr@clemson.edu"] } });
    expect(mail.subject.startsWith("[" + (area.id === "general" ? "GENERAL" : area.officialName) + "]")).toBe(true);
    expect(mail.text).toContain("Who should answer: " + area.officialName); expect(mail.html).toBeUndefined(); expect(fetch).not.toHaveBeenCalled();
  });
  it("uses authenticated TLS with no logging or connection requeues", async () => {
    await api.POST(request()); expect(smtp.createTransport).toHaveBeenCalledWith(expect.objectContaining({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: inbox, pass: "abcdefghijklmnop" }, debug: false, logger: false, maxRequeues: 0, disableFileAccess: true, disableUrlAccess: true })); expect(smtp.close).toHaveBeenCalled();
  });
  it("reassigns only Biology", async () => {
    const original = routing.getClemsonAskRecipients; const table = { ...routing.clemsonAskAssignments, "biological-sciences": "replacement@example.edu" };
    vi.spyOn(routing,"getClemsonAskRecipients").mockImplementation((to,reply,area)=>original(to,reply,area,table));
    for (const area of areas) { expect((await api.POST(request({ answerAreaId: area.id }))).status).toBe(200); expect(smtp.sendMail.mock.calls.at(-1)![0].cc).toEqual([area.id === "biological-sciences" ? "replacement@example.edu" : "Nielsr@clemson.edu"]); }
  });
  it.each([undefined, "", "invalid-major", "__proto__"])("uses General for %s", async id => { await api.POST(request({ answerAreaId: id })); expect(smtp.sendMail.mock.calls[0][0].subject).toMatch(/^\[GENERAL\]/); });
  it("rejects visitor-supplied recipients", async () => { expect((await api.POST(request({ cc: "override@example.com" }))).status).toBe(400); expect(smtp.sendMail).not.toHaveBeenCalled(); });
  it("deduplicates identical To/CC and Reply-To addresses", async () => { vi.stubEnv("FOSCLEMSONEMAIL", "nielsr@clemson.edu"); await api.POST(request({ replyEmail: "Nielsr@clemson.edu" })); expect(smtp.sendMail.mock.calls[0][0]).toMatchObject({ to: ["nielsr@clemson.edu"], cc: [], replyTo: ["Nielsr@clemson.edu"] }); });
  it("rejects invalid configured assignments before SMTP", async () => { vi.spyOn(routing,"getClemsonAskRecipients").mockImplementation(() => { throw new Error("bad assignment"); }); expect((await api.POST(request())).status).toBe(503); expect(smtp.sendMail).not.toHaveBeenCalled(); });
  it("does not require Resend credentials for Gmail Ask", async () => { vi.stubEnv("RESEND_API_KEY", ""); vi.stubEnv("FOS_FROM_EMAIL", ""); expect((await api.GET().json()).available).toBe(true); expect((await api.POST(request())).status).toBe(200); });
  it.each(["", "wrong-length"])("fails closed without a valid Gmail credential: %s", async password => { vi.stubEnv("FOS_GMAIL_APP_PASSWORD", password); expect((await api.GET().json()).available).toBe(false); expect((await api.POST(request())).status).toBe(503); expect(smtp.sendMail).not.toHaveBeenCalled(); expect(fetch).not.toHaveBeenCalled(); });
  it("rejects an unknown transport without silently falling back", async () => { vi.stubEnv("FOS_ASK_TRANSPORT", "gmal"); expect((await api.POST(request())).status).toBe(503); expect(smtp.sendMail).not.toHaveBeenCalled(); expect(fetch).not.toHaveBeenCalled(); });
  it.each(["EAUTH", "EENVELOPE", "EMESSAGE"])("reports %s as a failed send without retrying", async code => { smtp.sendMail.mockRejectedValue({ code, response: "private provider detail" }); const r=await api.POST(request()); expect(r.status).toBe(502); const body=await r.json(); expect(body).toMatchObject({ ok:false, deliveryUnconfirmed:false }); expect(JSON.stringify(body)).not.toContain("private"); expect(smtp.sendMail).toHaveBeenCalledTimes(1); expect(fetch).not.toHaveBeenCalled(); });
  it("treats partial recipient acceptance as unconfirmed", async () => { smtp.sendMail.mockResolvedValue({ accepted:[inbox], rejected:["Nielsr@clemson.edu"], messageId:"partial" }); const r=await api.POST(request()); expect(r.status).toBe(502); expect(await r.json()).toMatchObject({ ok:false, deliveryUnconfirmed:true }); });
  it("does not resend an identical concurrent request on this instance", async () => { const input = { to:[inbox], cc:["nielsr@clemson.edu"], replyTo:[asker,inbox], subject:"same", text:"same", requestKey:"same" }; await Promise.all([gmail.sendGmailAsk(input),gmail.sendGmailAsk(input)]); expect(smtp.sendMail).toHaveBeenCalledTimes(1); });
  it("does not retry after an uncertain timeout", async () => {
    vi.useFakeTimers(); smtp.sendMail.mockImplementation(() => new Promise(() => {}));
    const input = { to:[inbox], cc:["nielsr@clemson.edu"], replyTo:[asker,inbox], subject:"timeout", text:"timeout", requestKey:"timeout" };
    const first = gmail.sendGmailAsk(input); const assertion = expect(first).rejects.toMatchObject({ reason:"delivery_unconfirmed" }); await vi.advanceTimersByTimeAsync(12001); await assertion;
    await expect(gmail.sendGmailAsk(input)).rejects.toMatchObject({ reason:"delivery_unconfirmed" }); expect(smtp.sendMail).toHaveBeenCalledTimes(1); expect(smtp.close).toHaveBeenCalled();
  });
  it("retains Resend for Presentation Feedback", async () => { const r=await api.POST(request({ kind:"review", rating:5, feedback:"Helpful", question:"", submissionToken:"123e4567-e89b-42d3-a456-426614174000" })); expect(r.status).toBe(200); expect(smtp.sendMail).not.toHaveBeenCalled(); const sent=JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body)); expect(sent.to).toEqual([inbox]); expect(sent.cc).toBeUndefined(); });
  it("shows an honest browser message for ambiguous delivery", () => { const recovery=contactFailureRecovery({ok:false,mode:"send_failed",error:"unconfirmed",deliveryUnconfirmed:true},"Retry"); expect(recovery.message).toContain("Delivery could not be confirmed"); expect(recovery.message).not.toContain("was not sent"); });
});
