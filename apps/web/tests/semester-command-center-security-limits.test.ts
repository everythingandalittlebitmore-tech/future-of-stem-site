import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_EXTRACTED_TEXT_CHARACTERS, MAX_PDF_PAGES, pdfExtractionLimitWarning, processFile } from "@/lib/semester-command-center/extraction";
import { loadModel, saveModel } from "@/lib/semester-command-center/persistence";
import {
  MAX_AI_IMPORT_BYTES,
  SCC_LIMITS,
  extractJsonObject,
  normalizeAiResponse,
  semesterCommandCenterBackupV1Schema,
  validateAiImportFile,
} from "@/lib/semester-command-center/schema";
import type { SemesterCommandCenterBackupV1 } from "@/lib/semester-command-center/types";
import { buildSemesterModel } from "./fixtures/semester-command-center/model";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Semester Command Center security boundaries", () => {
  it("rejects oversized text and JSON files before parsing", () => {
    const oversized = "x".repeat(MAX_AI_IMPORT_BYTES + 1);
    expect(() => extractJsonObject(oversized)).toThrow(/5 MB safety limit/i);
    expect(validateAiImportFile({ size: MAX_AI_IMPORT_BYTES + 1 })).toMatch(/5 MB safety limit/i);
    expect(validateAiImportFile({ size: MAX_AI_IMPORT_BYTES })).toBeUndefined();
  });

  it("enforces the documented course and event collection limits", () => {
    const semester = buildSemesterModel().semester;
    const courses = Array.from({ length: SCC_LIMITS.courses + 1 }, (_, index) => ({
      id: `course-${index}`,
      code: `C${index}`,
      title: `Course ${index}`,
    }));
    expect(() => normalizeAiResponse(JSON.stringify({ courses, events: [], unresolved: [] }), semester, []))
      .toThrow(/courses/i);

    const events = Array.from({ length: SCC_LIMITS.events + 1 }, (_, index) => ({
      id: `event-${index}`,
      courseId: "course-0",
      title: `Event ${index}`,
      type: "assignment",
      startDate: "2026-09-01",
    }));
    expect(() => normalizeAiResponse(JSON.stringify({
      courses: [{ id: "course-0", code: "CS 1000", title: "Computing" }],
      events,
      unresolved: [],
    }), semester, [])).toThrow(/events/i);
  });

  it("reports and strips unknown nested fields and unsafe useful links", () => {
    const semester = buildSemesterModel().semester;
    const result = normalizeAiResponse(JSON.stringify({
      courses: [{
        id: "course-1",
        code: "CS 1000",
        title: "Computing",
        hiddenCourseValue: "ignored",
        instructors: [{ name: "Instructor", hiddenInstructorValue: "ignored" }],
        importantLinks: [
          { label: "Course site", url: "https://example.edu/course", hiddenLinkValue: "ignored" },
          { label: "Unsafe link", url: "javascript:alert(1)" },
        ],
      }],
      events: [],
      unresolved: [],
    }), semester, []);

    expect(result.ignoredFields).toEqual(expect.arrayContaining([
      "courses.0.hiddenCourseValue",
      "courses.0.instructors.0.hiddenInstructorValue",
      "courses.0.importantLinks.0.hiddenLinkValue",
    ]));
    expect(result.model.courses[0]).not.toHaveProperty("hiddenCourseValue");
    expect(result.model.courses[0].instructors[0]).not.toHaveProperty("hiddenInstructorValue");
    expect(result.model.courses[0].importantLinks).toEqual([
      { label: "Course site", url: "https://example.edu/course" },
    ]);
    expect(result.diagnostics).toEqual(expect.arrayContaining([
      expect.objectContaining({
        path: "courses.0.importantLinks.1.url",
        severity: "error",
      }),
    ]));
  });

  it("validates and strips a complete persisted BackupV1 envelope", () => {
    const model = {
      ...buildSemesterModel(),
      unrecognizedRootValue: "ignored",
    };
    const parsed = semesterCommandCenterBackupV1Schema.parse(model);
    expect(parsed.schemaVersion).toBe(1);
    expect(parsed).not.toHaveProperty("unrecognizedRootValue");
  });

  it("returns explicit persistence recovery and quota states", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      get length() { return store.size; },
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    });
    const model = buildSemesterModel();
    expect(saveModel(model)).toEqual({ status: "saved" });
    expect(loadModel()).toMatchObject({ status: "restored" });

    store.set("fos-semester-command-center-v1", JSON.stringify({
      ...model,
      events: Array.from({ length: SCC_LIMITS.events + 1 }, () => model.events[0]),
    }));
    expect(loadModel()).toMatchObject({ status: "invalid" });

    vi.stubGlobal("localStorage", {
      setItem: () => {
        throw new DOMException("Storage full", "QuotaExceededError");
      },
    });
    expect(saveModel(model)).toMatchObject({ status: "quota_exceeded" });
  });

  it("rejects invalid models before attempting browser storage", () => {
    let writeAttempted = false;
    vi.stubGlobal("localStorage", {
      setItem: () => {
        writeAttempted = true;
      },
    });
    const invalid = {
      ...buildSemesterModel(),
      events: Array.from({ length: SCC_LIMITS.events + 1 }, () => buildSemesterModel().events[0]),
    } as SemesterCommandCenterBackupV1;
    expect(saveModel(invalid)).toMatchObject({ status: "invalid" });
    expect(writeAttempted).toBe(false);
  });

  it("honors cancellation before document parsing", async () => {
    const controller = new AbortController();
    controller.abort();
    const result = await processFile(
      new File(["content"], "course.txt", { type: "text/plain" }),
      { signal: controller.signal },
    );
    expect(result).toMatchObject({ status: "failed", warning: "Processing was canceled." });
  });

  it("returns promptly when cancellation occurs during an asynchronous file read", async () => {
    const pendingRead = new Promise<ArrayBuffer>(() => undefined);
    const file = {
      name: "slow-course.txt",
      type: "text/plain",
      size: 1,
      lastModified: 0,
      arrayBuffer: vi.fn(() => pendingRead),
    } as unknown as File;
    const controller = new AbortController();
    const processing = processFile(file, { signal: controller.signal });
    controller.abort();

    await expect(processing).resolves.toMatchObject({
      status: "failed",
      warning: "Processing was canceled.",
    });
    expect(file.arrayBuffer).toHaveBeenCalledOnce();
  });

  it("caps PDF page traversal and extracted text at explicit boundaries", () => {
    expect(pdfExtractionLimitWarning(MAX_PDF_PAGES)).toBeUndefined();
    expect(pdfExtractionLimitWarning(MAX_PDF_PAGES + 1)).toMatch(/201 pages.*up to 200 pages.*split/i);
    expect(pdfExtractionLimitWarning(1, MAX_EXTRACTED_TEXT_CHARACTERS)).toBeUndefined();
    expect(pdfExtractionLimitWarning(1, MAX_EXTRACTED_TEXT_CHARACTERS + 1)).toMatch(/2,000,000 characters.*split/i);
  });

  it("forces review when citations do not match uploaded source identity or page bounds", () => {
    const base = buildSemesterModel();
    const result = normalizeAiResponse(JSON.stringify({
      courses: [{
        id: "course-1",
        code: "CS 1000",
        title: "Computing",
        meetings: [{
          days: ["Mon"],
          sourceReferences: [{ sourceId: "missing-source", fileName: "sample-syllabus.txt", page: 1 }],
        }],
      }],
      events: [{
        courseId: "course-1",
        title: "Exam",
        type: "exam",
        startDate: "2026-09-01",
        sourceReferences: [{ sourceId: "source-1", fileName: "wrong-name.txt", page: 2 }],
      }],
      unresolved: [],
    }), base.semester, base.sources);

    expect(result.model.courses[0].meetings[0].needsReview).toBe(true);
    expect(result.model.events[0].needsReview).toBe(true);
    expect(result.diagnostics).toEqual(expect.arrayContaining([
      expect.objectContaining({ path: "courses.0.meetings.0.sourceReferences.0.sourceId", severity: "error" }),
      expect.objectContaining({ path: "events.0.sourceReferences.0.fileName", severity: "error" }),
      expect.objectContaining({ path: "events.0.sourceReferences.0.page", severity: "error" }),
    ]));
  });
});
