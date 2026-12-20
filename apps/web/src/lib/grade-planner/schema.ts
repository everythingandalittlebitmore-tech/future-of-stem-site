import { z } from "zod";

export const GRADE_PLANNER_LIMITS = {
  storageBytes: 64_000,
  backupBytes: 256_000,
  pasteBytes: 256_000,
  courseName: 120,
  assignmentName: 240,
  note: 1_000,
  originalRow: 2_000,
  id: 120,
  assignments: 500,
  points: 1_000_000,
} as const;

const optionalPoints = z.number().finite().min(0).max(GRADE_PLANNER_LIMITS.points).nullable();
const optionalPercent = z.number().finite().min(0).max(100).nullable();
const boundedNullable = (maximum: number) => z.string().max(maximum).nullable();

export const gradeAssignmentV2Schema = z.object({
  id: z.string().trim().min(1).max(GRADE_PLANNER_LIMITS.id),
  name: z.string().trim().min(1).max(GRADE_PLANNER_LIMITS.assignmentName),
  status: z.enum(["graded", "remaining", "missing", "excused", "excluded", "unresolved"]),
  reviewState: z.enum(["check", "confirmed", "entered", "excluded"]),
  pointsEarned: optionalPoints,
  pointsPossible: optionalPoints,
  scenarioPoints: optionalPoints,
  sourceRow: z.number().int().positive().max(100_000).nullable(),
  originalRow: boundedNullable(GRADE_PLANNER_LIMITS.originalRow),
  note: boundedNullable(GRADE_PLANNER_LIMITS.note),
  courseHint: boundedNullable(GRADE_PLANNER_LIMITS.courseName),
}).strict().superRefine((assignment, context) => {
  if (assignment.status === "graded") {
    if (assignment.pointsEarned === null) addIssue(context, ["pointsEarned"], "Graded work requires points earned.");
    if (assignment.pointsPossible === null || assignment.pointsPossible <= 0) addIssue(context, ["pointsPossible"], "Graded work requires possible points greater than zero.");
  }
  if (assignment.status === "remaining") {
    if (assignment.pointsEarned !== null) addIssue(context, ["pointsEarned"], "Remaining work cannot already have points earned.");
    if (assignment.pointsPossible === null || assignment.pointsPossible <= 0) addIssue(context, ["pointsPossible"], "Remaining work requires possible points greater than zero.");
  }
  if (assignment.status === "missing") {
    if (assignment.pointsPossible === null || assignment.pointsPossible <= 0) addIssue(context, ["pointsPossible"], "Missing work requires possible points greater than zero.");
    if (assignment.pointsEarned !== null && assignment.pointsEarned !== 0) addIssue(context, ["pointsEarned"], "Missing work must have zero earned points.");
  }
  if (assignment.pointsEarned !== null && assignment.pointsPossible !== null && assignment.pointsEarned > assignment.pointsPossible) {
    addIssue(context, ["pointsEarned"], "Earned points cannot exceed possible points in the ordinary-points model.");
  }
  if (assignment.scenarioPoints !== null) {
    if (assignment.status !== "remaining") addIssue(context, ["scenarioPoints"], "Only remaining work may have scenario points.");
    if (assignment.pointsPossible !== null && assignment.scenarioPoints > assignment.pointsPossible) addIssue(context, ["scenarioPoints"], "Scenario points cannot exceed possible points.");
  }
  if (assignment.status === "unresolved" && assignment.reviewState !== "check") addIssue(context, ["reviewState"], "Unresolved rows must remain marked for review.");
  if (assignment.reviewState === "excluded" && assignment.status !== "excluded" && assignment.status !== "excused") addIssue(context, ["reviewState"], "Only excused or excluded rows may use the excluded review state.");
  if ((assignment.status === "excluded" || assignment.status === "excused") && assignment.reviewState !== "excluded") addIssue(context, ["reviewState"], "Excused and excluded rows require an explicit excluded review state.");
});

export const gradeCourseV2Schema = z.object({
  schemaVersion: z.literal(2),
  id: z.string().trim().min(1).max(GRADE_PLANNER_LIMITS.id),
  name: z.string().trim().max(GRADE_PLANNER_LIMITS.courseName),
  targetPercent: optionalPercent,
  pointsModelConfirmed: z.boolean(),
  assignments: z.array(gradeAssignmentV2Schema).max(GRADE_PLANNER_LIMITS.assignments),
  createdAt: z.string().datetime({ offset: true }).max(64),
  updatedAt: z.string().datetime({ offset: true }).max(64),
}).strict().superRefine((course, context) => {
  const ids = new Set<string>();
  course.assignments.forEach((assignment, index) => {
    if (ids.has(assignment.id)) addIssue(context, ["assignments", index, "id"], "Assignment IDs must be unique within the course.");
    ids.add(assignment.id);
  });
});

export type GradeAssignmentV2 = z.infer<typeof gradeAssignmentV2Schema>;
export type GradeCourseV2 = z.infer<typeof gradeCourseV2Schema>;

export function createGradeCourseV2(now: Date = new Date()): GradeCourseV2 {
  const timestamp = now.toISOString();
  return { schemaVersion: 2, id: "course-1", name: "", targetPercent: null, pointsModelConfirmed: false, assignments: [], createdAt: timestamp, updatedAt: timestamp };
}

function addIssue(context: z.RefinementCtx, path: PropertyKey[], message: string): void {
  context.addIssue({ code: "custom", path, message });
}

// V1 aggregate compatibility. Public interfaces should use GradeCourseV2.
export const pointsPlannerDraftSchema = z.object({
  schemaVersion: z.literal(1),
  courseName: z.string().trim().max(GRADE_PLANNER_LIMITS.courseName),
  simplePointsConfirmed: z.boolean(),
  earnedPoints: optionalPoints,
  gradedPossiblePoints: optionalPoints,
  remainingPossiblePoints: optionalPoints,
  targetPercent: optionalPercent,
  hypotheticalRemainingPoints: optionalPoints,
  lmsDisplayedPercent: optionalPercent,
  updatedAt: z.string().datetime({ offset: true }).max(64),
}).strict().superRefine((draft, context) => {
  if (draft.earnedPoints !== null && draft.gradedPossiblePoints !== null && draft.earnedPoints > draft.gradedPossiblePoints) addIssue(context, ["earnedPoints"], "Earned points cannot exceed possible points in this ordinary-points preview.");
  if (draft.hypotheticalRemainingPoints !== null && draft.remainingPossiblePoints !== null && draft.hypotheticalRemainingPoints > draft.remainingPossiblePoints) addIssue(context, ["hypotheticalRemainingPoints"], "Hypothetical points cannot exceed the known remaining points.");
});

export type PointsPlannerDraft = z.infer<typeof pointsPlannerDraftSchema>;
export function createPointsPlannerDraft(now: Date = new Date()): PointsPlannerDraft {
  return { schemaVersion: 1, courseName: "", simplePointsConfirmed: false, earnedPoints: null, gradedPossiblePoints: null, remainingPossiblePoints: null, targetPercent: null, hypotheticalRemainingPoints: null, lmsDisplayedPercent: null, updatedAt: now.toISOString() };
}
