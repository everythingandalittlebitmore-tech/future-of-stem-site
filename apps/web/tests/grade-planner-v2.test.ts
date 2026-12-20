import { describe, expect, it } from "vitest";
import {
  GradeCourseBackupError,
  calculateGradeCourseV2,
  clearGradePlannerSession,
  clearLegacyGradePlannerStorage,
  confirmParsedAssignment,
  courseFromParsedRows,
  createGradeCourseV2,
  createGradePlannerSession,
  exportGradeCourseBackup,
  gradeCourseV2Schema,
  importGradeCourseBackup,
  parseGradeRows,
  replaceSessionCourse,
  type GradeAssignmentV2,
  type GradeCourseV2,
} from "@/lib/grade-planner";

const now = new Date("2026-08-02T12:00:00.000Z");
const row = (value: Partial<GradeAssignmentV2> & Pick<GradeAssignmentV2, "id" | "name" | "status">): GradeAssignmentV2 => ({
  reviewState: value.status === "excluded" || value.status === "excused" ? "excluded" : "entered",
  pointsEarned: null,
  pointsPossible: null,
  scenarioPoints: null,
  sourceRow: null,
  originalRow: null,
  note: null,
  courseHint: null,
  ...value,
});
function course(assignments: GradeAssignmentV2[], overrides: Partial<GradeCourseV2> = {}): GradeCourseV2 {
  return gradeCourseV2Schema.parse({ ...createGradeCourseV2(now), name: "CHEM 101", targetPercent: 75, pointsModelConfirmed: true, assignments, ...overrides });
}

describe("GradeCourseV2 deterministic points engine", () => {
  it("calculates actual, bounds, target need, and per-item scenarios", () => {
    const result = calculateGradeCourseV2(course([
      row({ id: "exam", name: "Exam", status: "graded", pointsEarned: 80, pointsPossible: 100 }),
      row({ id: "missing", name: "Quiz", status: "missing", pointsEarned: 0, pointsPossible: 20 }),
      row({ id: "final", name: "Final", status: "remaining", pointsPossible: 100, scenarioPoints: 90 }),
      row({ id: "excused", name: "Excused lab", status: "excused", pointsPossible: 50 }),
      row({ id: "excluded", name: "Dropped draft", status: "excluded", pointsPossible: 30 }),
    ]));
    expect(result.status).toBe("ready");
    expect(result.actualPercent).toBeCloseTo(66.6666666667, 9);
    expect(result.minimumFinalPercent).toBeCloseTo(36.3636363636, 9);
    expect(result.maximumFinalPercent).toBeCloseTo(81.8181818182, 9);
    expect(result.scenarioFinalPercent).toBeCloseTo(77.2727272727, 9);
    expect(result.requiredRemainingPoints).toBe(85);
    expect(result.requiredRemainingAveragePercent).toBe(85);
    expect(result.itemResults.find((item) => item.assignmentId === "excused")?.includedInFinal).toBe(false);
  });

  it("blocks unchecked, unresolved, mixed-course, and invalid rows", () => {
    const unchecked = row({ id: "x", name: "Unknown", status: "unresolved", reviewState: "check", originalRow: "Unknown,?,10" });
    expect(calculateGradeCourseV2(course([unchecked])).issues.join(" ")).toMatch(/Review|Resolve/);
    expect(calculateGradeCourseV2(course([
      row({ id: "a", name: "A", status: "graded", pointsEarned: 5, pointsPossible: 10, courseHint: "CHEM 101" }),
      row({ id: "b", name: "B", status: "remaining", pointsPossible: 10, courseHint: "PHYS 101" }),
    ])).issues).toContain("Rows appear to come from more than one course. Keep exactly one course in this planner.");
  });

  it("keeps Actual independent from scenario points and reports secured/impossible boundaries", () => {
    const base = [row({ id: "g", name: "Graded", status: "graded", pointsEarned: 90, pointsPossible: 100 }), row({ id: "r", name: "Remaining", status: "remaining", pointsPossible: 20, scenarioPoints: 0 })];
    const zero = calculateGradeCourseV2(course(base, { targetPercent: 70 }));
    const perfect = calculateGradeCourseV2(course([{ ...base[0] }, { ...base[1], scenarioPoints: 20 }], { targetPercent: 95 }));
    expect(zero.actualPercent).toBe(perfect.actualPercent);
    expect(zero.outcome).toBe("secured");
    expect(perfect.outcome).toBe("impossible");
  });
});

describe("local grade row parser", () => {
  it("detects a CSV header, preserves original rows, and requires confirmation", () => {
    const parsed = parseGradeRows('Course,Assignment,Points Earned,Points Possible,Status,Scenario Points\nCHEM 101,"Exam, Midterm",84,100,graded,\nCHEM 101,Final,,120,remaining,96');
    expect(parsed).toMatchObject({ delimiter: "csv", headerDetected: true, status: "review", canImport: true, suggestedCourseName: "CHEM 101" });
    expect(parsed.rows[0].originalRow).toContain('"Exam, Midterm"');
    expect(parsed.rows[0].assignment).toMatchObject({ name: "Exam, Midterm", pointsEarned: 84, pointsPossible: 100, reviewState: "check" });
    const imported = courseFromParsedRows(parsed, now);
    expect(calculateGradeCourseV2({ ...imported, targetPercent: 80, pointsModelConfirmed: true }).status).toBe("blocked");
    const confirmed = imported.assignments.map(confirmParsedAssignment);
    expect(calculateGradeCourseV2({ ...imported, targetPercent: 80, pointsModelConfirmed: true, assignments: confirmed }).status).toBe("ready");
  });

  it("flags unsupported statuses, ambiguous whitespace, duplicates, and mixed courses", () => {
    const unsupported = parseGradeRows("Assignment,Points Earned,Points Possible,Status\nExam,8,10,dropped");
    expect(unsupported.rows[0].assignment.status).toBe("unresolved");
    expect(unsupported.issues.some((issue) => issue.code === "unsupported-status")).toBe(true);
    expect(parseGradeRows("Mystery assignment text").rows[0].assignment.status).toBe("unresolved");
    expect(parseGradeRows("Assignment,Earned,Possible\nExam,8,10\nExam,9,10").canImport).toBe(false);
    expect(parseGradeRows("Course,Assignment,Earned,Possible\nCHEM,Exam,8,10\nPHYS,Quiz,9,10").canImport).toBe(false);
  });

  it("parses deterministic whitespace earned/possible rows but marks inference", () => {
    const parsed = parseGradeRows("Midterm Exam 18 / 20 graded");
    expect(parsed.rows[0].assignment).toMatchObject({ name: "Midterm Exam", pointsEarned: 18, pointsPossible: 20, status: "graded" });
    expect(parsed.issues.some((issue) => issue.code === "inferred-layout")).toBe(true);
  });
});

describe("bounded backups and session-only state", () => {
  it("round-trips a strict backup and rejects unknown or oversized input", () => {
    const value = course([row({ id: "g", name: "Exam", status: "graded", pointsEarned: 9, pointsPossible: 10 })]);
    expect(importGradeCourseBackup(exportGradeCourseBackup(value))).toEqual(value);
    expect(() => importGradeCourseBackup(JSON.stringify({ format: "fos-grade-course", version: 2, exportedAt: now.toISOString(), course: value, unknown: true }))).toThrow(GradeCourseBackupError);
    expect(() => importGradeCourseBackup(`"${"x".repeat(256_001)}"`)).toThrow(/256 KB/);
  });

  it("updates only in-memory session objects and clears only legacy keys", () => {
    const first = createGradePlannerSession(now);
    const updatedCourse = { ...first.course, name: "CHEM 101" };
    const second = replaceSessionCourse(first, updatedCourse);
    expect(second).toMatchObject({ revision: 1, course: { name: "CHEM 101" } });
    expect(first.course.name).toBe("");
    expect(clearGradePlannerSession(second, now).revision).toBe(0);
    const values = new Map([["fos-grade-planner-v1", "old"], ["unrelated", "keep"]]);
    clearLegacyGradePlannerStorage({ removeItem(key) { values.delete(key); } });
    expect(values.get("fos-grade-planner-v1")).toBeUndefined();
    expect(values.get("unrelated")).toBe("keep");
  });
});
