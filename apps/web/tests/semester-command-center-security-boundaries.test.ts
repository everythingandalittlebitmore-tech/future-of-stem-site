import { describe, expect, it } from "vitest";
import { normalizeAiResponse, SCC_LIMITS } from "@/lib/semester-command-center/schema";
import { buildSemesterModel } from "./fixtures/semester-command-center/model";

const semester = buildSemesterModel().semester;
const reference = { fileName: "source.pdf", page: 1, snippet: "Supported text" };
const baseCourse = { id: "course-1", code: "CS 1000", title: "Computing" };

function importPayload(course: Record<string, unknown>, events: Array<Record<string, unknown>> = []): void {
  normalizeAiResponse(JSON.stringify({ courses: [course], events, unresolved: [] }), semester, []);
}

describe("Semester Command Center nested security boundaries", () => {
  it.each([
    ["meetings", Array.from({ length: SCC_LIMITS.meetingsPerCourse + 1 }, () => ({ days: ["MO"] }))],
    ["instructors", Array.from({ length: SCC_LIMITS.instructorsPerCourse + 1 }, () => ({ name: "Instructor" }))],
    ["importantLinks", Array.from({ length: SCC_LIMITS.linksPerCourse + 1 }, () => ({ label: "Link", url: "https://example.edu" }))],
    ["gradingCategories", Array.from({ length: SCC_LIMITS.gradingCategoriesPerCourse + 1 }, () => ({ label: "Work" }))],
    ["policies", Array.from({ length: SCC_LIMITS.policiesPerCourse + 1 }, () => "Policy")],
    ["sourceReferences", Array.from({ length: SCC_LIMITS.sourceReferencesPerRecord + 1 }, () => reference)],
  ])("rejects an oversized %s collection", (field, value) => {
    expect(() => importPayload({ ...baseCourse, [field]: value })).toThrow(new RegExp(field, "i"));
  });

  it.each([
    ["id", "x".repeat(SCC_LIMITS.id + 1)],
    ["title", "x".repeat(SCC_LIMITS.title + 1)],
    ["description", "x".repeat(SCC_LIMITS.description + 1)],
    ["location", "x".repeat(SCC_LIMITS.location + 1)],
    ["recurrence", "x".repeat(SCC_LIMITS.recurrence + 1)],
    ["conflictNotes", "x".repeat(SCC_LIMITS.conflictOrUnresolvedText + 1)],
  ])("rejects an oversized event %s", (field, value) => {
    expect(() => importPayload(baseCourse, [{
      id: "event-1",
      courseId: "course-1",
      title: "Assignment",
      type: "assignment",
      startDate: "2026-09-01",
      sourceReferences: [reference],
      [field]: value,
    }])).toThrow(new RegExp(field, "i"));
  });

  it("rejects oversized evidence and unresolved records", () => {
    expect(() => importPayload({
      ...baseCourse,
      sourceReferences: [{ ...reference, snippet: "x".repeat(SCC_LIMITS.evidenceExcerpt + 1) }],
    })).toThrow(/snippet/i);

    expect(() => normalizeAiResponse(JSON.stringify({
      courses: [],
      events: [],
      unresolved: Array.from({ length: SCC_LIMITS.unresolved + 1 }, () => "Unknown date"),
    }), semester, [])).toThrow(/unresolved/i);

    expect(() => normalizeAiResponse(JSON.stringify({
      courses: [],
      events: [],
      unresolved: ["x".repeat(SCC_LIMITS.conflictOrUnresolvedText + 1)],
    }), semester, [])).toThrow(/unresolved/i);
  });
});
