import { describe, expect, it, vi } from "vitest";
import { unzipSync, strToU8 } from "fflate";
import { processFile, scheduleImagesFromClipboard, validateFileBatch, MAX_FILE_SIZE } from "@/lib/semester-command-center/extraction";
import { generateIcs, generateSemesterZip, zonedDateTime } from "@/lib/semester-command-center/exports";
import { clearSemesterData, loadModel, saveModel } from "@/lib/semester-command-center/persistence";
import { approvedEvents, exportWarnings, generateVisibleReminders, refreshIssues } from "@/lib/semester-command-center/review";
import { extractJsonObject, normalizeAiResponse } from "@/lib/semester-command-center/schema";
import type { ProcessedFile } from "@/lib/semester-command-center/types";
import { aiResponse, buildSemesterModel } from "./fixtures/semester-command-center/model";

describe("Semester Command Center import contract", () => {
  it("extracts the first balanced JSON object from fences and explanation", () => {
    expect(extractJsonObject(`Here is the result:\n\`\`\`json\n${JSON.stringify({ ok: true, nested: { value: "}" } })}\n\`\`\`\nDone.`)).toEqual({ ok: true, nested: { value: "}" } });
  });

  it("preserves unknown types, reports extras, and safely rekeys collisions", () => {
    const model = buildSemesterModel();
    const first = normalizeAiResponse(JSON.stringify(aiResponse), model.semester, model.sources);
    const second = normalizeAiResponse(JSON.stringify(aiResponse), model.semester, model.sources);
    expect(first.model.courses[1].id).not.toBe("duplicate");
    expect(first.model.events[1].id).not.toBe("same-event");
    expect(first.model.events[1]).toMatchObject({ type: "unknown", originalType: "reading", needsReview: true });
    expect(first.ignoredFields).toEqual(expect.arrayContaining(["extraRootField", "events.1.extraEventField"]));
    expect(first.rekeyedIds).toHaveLength(3);
    expect(first.model.courses.map((course) => course.id)).toEqual(second.model.courses.map((course) => course.id));
  });

  it("reports malformed field paths in plain language", () => {
    expect(() => normalizeAiResponse(JSON.stringify({ courses: "wrong" }), buildSemesterModel().semester, [])).toThrow(/courses/i);
  });
});

describe("review, reminders, and export gating", () => {
  it("detects invalid dates, similar duplicates, exam conflicts, and meeting overlaps", () => {
    const base = buildSemesterModel();
    const model = refreshIssues({
      ...base,
      courses: [...base.courses, { ...base.courses[0], id: "course-2", code: "MATH 1060", meetings: [{ ...base.courses[0].meetings[0], id: "meeting-2", courseId: "course-2" }] }],
      events: [
        { ...base.events[0], approval: "draft" },
        { ...base.events[0], id: "duplicate", title: "Assignment paths and escaping", approval: "draft" },
        { ...base.events[1], approval: "draft" },
        { ...base.events[1], id: "exam-2", courseId: "course-2", title: "Calculus exam", approval: "draft" },
        { ...base.events[0], id: "bad-date", title: "Impossible", startDate: "2026-02-30", approval: "draft" },
      ],
    });
    expect(model.issues.map((issue) => issue.kind)).toEqual(expect.arrayContaining(["invalid", "duplicate", "conflict"]));
    expect(approvedEvents(model)).toHaveLength(0);
  });

  it("creates 7-day and 14-day visible reminders and warns when one falls before term", () => {
    const base = refreshIssues(buildSemesterModel());
    expect(generateVisibleReminders(base).map((item) => item.daysBefore)).toEqual([7, 7, 14]);
    const early = refreshIssues({ ...base, events: [{ ...base.events[0], startDate: "2026-08-25" }] });
    expect(generateVisibleReminders(early)).toHaveLength(0);
    expect(exportWarnings(early)[0]).toMatch(/before the semester/i);
  });

  it("honors a null reminder override as disabled", () => {
    const model = refreshIssues({ ...buildSemesterModel(), events: [{ ...buildSemesterModel().events[0], reminderDaysBefore: null }] });
    expect(generateVisibleReminders(model)).toHaveLength(0);
    expect(generateIcs(model)).not.toContain("event-assignment-reminder");
  });
});

describe("ICS, ZIP, files, and persistence", () => {
  it("exports stable escaped ICS with UTC instants, bounded recurrence, alarms, and timezone metadata", () => {
    const model = refreshIssues(buildSemesterModel());
    const first = generateIcs(model);
    const second = generateIcs(model);
    expect(first).toBe(second);
    expect(first).toContain("X-WR-TIMEZONE:America/New_York");
    expect(first).toContain("RRULE:FREQ=WEEKLY;BYDAY=MO,WE;UNTIL=20261209T235959");
    expect(first).toContain("BEGIN:VALARM");
    expect(first).toContain("DTSTART:20261102T143000Z");
    expect(first).toContain("Assignment\\, paths\\; and \\\\ escaping");
    expect(first).toContain("DTEND;VALUE=DATE:20260915");
    expect(zonedDateTime("2026-03-09", "09:00", "America/New_York")).toEqual([2026, 3, 9, 13, 0]);
  });

  it("builds a ZIP containing exactly PDF, ICS, and JSON", async () => {
    const blob = await generateSemesterZip(refreshIssues(buildSemesterModel()));
    const files = unzipSync(new Uint8Array(await blob.arrayBuffer()));
    expect(Object.keys(files).sort()).toEqual(["fall-2026-backup.json", "fall-2026-calendar.ics", "fall-2026-reference-packet.pdf"]);
    expect(files["fall-2026-reference-packet.pdf"].slice(0, 4)).toEqual(strToU8("%PDF"));
  });

  it("enforces file limits and uses content hashes for duplicate IDs", async () => {
    const textA = new File(["same content"], "first.txt", { type: "text/plain" });
    const textB = new File(["same content"], "second.txt", { type: "text/plain" });
    const a = await processFile(textA); const b = await processFile(textB);
    expect(a.id).toBe(b.id);
    const oversized = new File([new Uint8Array(MAX_FILE_SIZE + 1)], "large.txt", { type: "text/plain" });
    expect(validateFileBatch([], [oversized])).toMatch(/25 MB/i);
    const existing = Array.from({ length: 5 }, (_, index) => ({ file: new File(["x"], `${index}.txt`) })) as ProcessedFile[];
    expect(validateFileBatch(existing, [new File(["x"], "six.txt")])).toMatch(/five syllabus/i);
  });

  it("turns a pasted clipboard image into a local schedule file", () => {
    const source = new File([new Uint8Array([1, 2, 3])], "clipboard.png", { type: "image/png" });
    const clipboard = {
      items: { 0: { kind: "file", type: "image/png", getAsFile: () => source }, length: 1 },
      files: { length: 0 },
    } as unknown as Pick<DataTransfer, "items" | "files">;
    const files = scheduleImagesFromClipboard(clipboard, 12345);
    expect(files).toHaveLength(1);
    expect(files[0]).toMatchObject({ name: "pasted-class-schedule-12345.png", type: "image/png", lastModified: 12345 });
  });
  it("marks images for visual analysis without OCR claims", async () => {
    const result = await processFile(new File([new Uint8Array([1, 2, 3])], "schedule.jpg", { type: "image/jpeg" }));
    expect(result).toMatchObject({ status: "visual-required", extractedText: "" });
    expect(result.warning).toMatch(/outside AI/i);
  });

  it("restores structured data, rejects incompatible data, and clears all tool keys", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", { get length() { return store.size; }, key: (index: number) => Array.from(store.keys())[index] ?? null, getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => store.set(key, value), removeItem: (key: string) => store.delete(key) });
    const model = buildSemesterModel(); saveModel(model);
    expect(loadModel()).toMatchObject({ status: "restored", model: { schemaVersion: 1 } });
    store.set("fos-semester-command-center-v1", JSON.stringify({ schemaVersion: 2 }));
    expect(loadModel()).toMatchObject({ status: "incompatible" });
    store.set("fos-course-toolkit-model", "private legacy text"); store.set("fos-google-calendar-semester-1", "calendar-id"); clearSemesterData();
    expect(store.size).toBe(0);
    vi.unstubAllGlobals();
  });
});

