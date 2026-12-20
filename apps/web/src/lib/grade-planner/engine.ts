import { gradeCourseV2Schema, pointsPlannerDraftSchema, type GradeCourseV2, type PointsPlannerDraft } from "./schema";

export type GradeCourseOutcome = "needed" | "secured" | "impossible" | "blocked";
export type GradeItemResultV2 = {
  assignmentId: string;
  name: string;
  status: GradeCourseV2["assignments"][number]["status"];
  includedInActual: boolean;
  includedInFinal: boolean;
  earnedContribution: number;
  possibleContribution: number;
  minimumPoints: number;
  maximumPoints: number;
  scenarioPoints: number | null;
};
export type GradeCourseResultV2 = {
  status: "ready" | "blocked";
  issues: string[];
  actualPercent: number | null;
  minimumFinalPercent: number | null;
  maximumFinalPercent: number | null;
  scenarioFinalPercent: number | null;
  targetPercent: number | null;
  requiredRemainingPoints: number | null;
  requiredRemainingAveragePercent: number | null;
  outcome: GradeCourseOutcome;
  totals: {
    earnedPoints: number;
    currentPossiblePoints: number;
    remainingPossiblePoints: number;
    finalPossiblePoints: number;
    scenarioRemainingPoints: number | null;
  };
  itemResults: GradeItemResultV2[];
  formulas: string[];
  assumptions: string[];
};

export function calculateGradeCourseV2(input: GradeCourseV2): GradeCourseResultV2 {
  const parsed = gradeCourseV2Schema.safeParse(input);
  if (!parsed.success) return blockedV2([...new Set(parsed.error.issues.map((item) => item.message))]);
  const course = parsed.data;
  const issues: string[] = [];
  if (!course.pointsModelConfirmed) issues.push("Confirm that this course uses a points-based grading system.");
  if (course.targetPercent === null) issues.push("Enter a target percentage from 0 to 100.");
  course.assignments.forEach((assignment) => {
    if (assignment.reviewState === "check") issues.push(`Review “${assignment.name}” before calculating.`);
    if (assignment.status === "unresolved") issues.push(`Resolve the status or points for “${assignment.name}”.`);
  });
  const courseHints = new Set(course.assignments.map((item) => normalize(item.courseHint)).filter(Boolean));
  if (courseHints.size > 1) issues.push("Rows appear to come from more than one course. Keep exactly one course in this planner.");
  if (course.name.trim() && [...courseHints].some((hint) => hint !== normalize(course.name))) issues.push("An imported row has a course label that does not match this course.");

  let earnedPoints = 0;
  let currentPossiblePoints = 0;
  let remainingPossiblePoints = 0;
  let scenarioRemainingPoints = 0;
  let everyRemainingHasScenario = true;
  const itemResults: GradeItemResultV2[] = course.assignments.map((assignment) => {
    const graded = assignment.status === "graded";
    const missing = assignment.status === "missing";
    const remaining = assignment.status === "remaining";
    const includedInActual = graded || missing;
    const includedInFinal = includedInActual || remaining;
    const earnedContribution = graded ? assignment.pointsEarned ?? 0 : 0;
    const possibleContribution = includedInFinal ? assignment.pointsPossible ?? 0 : 0;
    if (includedInActual) {
      earnedPoints += earnedContribution;
      currentPossiblePoints += possibleContribution;
    }
    if (remaining) {
      remainingPossiblePoints += possibleContribution;
      if (assignment.scenarioPoints === null) everyRemainingHasScenario = false;
      else scenarioRemainingPoints += assignment.scenarioPoints;
    }
    return {
      assignmentId: assignment.id,
      name: assignment.name,
      status: assignment.status,
      includedInActual,
      includedInFinal,
      earnedContribution,
      possibleContribution,
      minimumPoints: earnedContribution,
      maximumPoints: graded ? earnedContribution : remaining ? possibleContribution : 0,
      scenarioPoints: graded ? earnedContribution : missing ? 0 : remaining ? assignment.scenarioPoints : null,
    };
  });
  if (currentPossiblePoints <= 0) issues.push("Enter at least one reviewed graded or missing assignment with possible points.");
  if (course.assignments.length === 0) issues.push("Enter at least one assignment.");
  if (issues.length > 0) return blockedV2([...new Set(issues)], itemResults, course.targetPercent);

  const finalPossiblePoints = currentPossiblePoints + remainingPossiblePoints;
  const actualPercent = earnedPoints / currentPossiblePoints * 100;
  const minimumFinalPercent = earnedPoints / finalPossiblePoints * 100;
  const maximumFinalPercent = (earnedPoints + remainingPossiblePoints) / finalPossiblePoints * 100;
  const scenarioFinalPercent = everyRemainingHasScenario
    ? (earnedPoints + scenarioRemainingPoints) / finalPossiblePoints * 100
    : null;
  const target = course.targetPercent!;
  const rawRequiredPoints = target / 100 * finalPossiblePoints - earnedPoints;
  let outcome: Exclude<GradeCourseOutcome, "blocked">;
  let requiredRemainingPoints: number;
  let requiredRemainingAveragePercent: number | null;
  if (rawRequiredPoints <= 0) {
    outcome = "secured";
    requiredRemainingPoints = 0;
    requiredRemainingAveragePercent = remainingPossiblePoints > 0 ? 0 : null;
  } else if (remainingPossiblePoints === 0 || rawRequiredPoints > remainingPossiblePoints) {
    outcome = "impossible";
    requiredRemainingPoints = rawRequiredPoints;
    requiredRemainingAveragePercent = remainingPossiblePoints > 0 ? rawRequiredPoints / remainingPossiblePoints * 100 : null;
  } else {
    outcome = "needed";
    requiredRemainingPoints = rawRequiredPoints;
    requiredRemainingAveragePercent = rawRequiredPoints / remainingPossiblePoints * 100;
  }
  return {
    status: "ready",
    issues: [],
    actualPercent,
    minimumFinalPercent,
    maximumFinalPercent,
    scenarioFinalPercent,
    targetPercent: target,
    requiredRemainingPoints,
    requiredRemainingAveragePercent,
    outcome,
    totals: { earnedPoints, currentPossiblePoints, remainingPossiblePoints, finalPossiblePoints, scenarioRemainingPoints: everyRemainingHasScenario ? scenarioRemainingPoints : null },
    itemResults,
    formulas: [
      `${format(earnedPoints)} ÷ ${format(currentPossiblePoints)} × 100 = ${format(actualPercent)}% actual`,
      `${format(earnedPoints)} ÷ ${format(finalPossiblePoints)} × 100 = ${format(minimumFinalPercent)}% minimum`,
      `(${format(earnedPoints)} + ${format(remainingPossiblePoints)}) ÷ ${format(finalPossiblePoints)} × 100 = ${format(maximumFinalPercent)}% maximum`,
      `${format(target)}% × ${format(finalPossiblePoints)} − ${format(earnedPoints)} = ${format(rawRequiredPoints)} points required`,
      ...(scenarioFinalPercent === null ? [] : [`(${format(earnedPoints)} + ${format(scenarioRemainingPoints)}) ÷ ${format(finalPossiblePoints)} × 100 = ${format(scenarioFinalPercent)}% scenario`]),
    ],
    assumptions: [
      "Only reviewed ordinary-points assignments from this one course are calculated.",
      "Missing work counts as zero; excused and excluded work does not count.",
      "Minimum gives remaining work zero points; maximum gives it all possible points.",
      "Any unresolved or unchecked row blocks the calculation.",
    ],
  };
}

function blockedV2(issues: string[], itemResults: GradeItemResultV2[] = [], targetPercent: number | null = null): GradeCourseResultV2 {
  return {
    status: "blocked",
    issues,
    actualPercent: null,
    minimumFinalPercent: null,
    maximumFinalPercent: null,
    scenarioFinalPercent: null,
    targetPercent,
    requiredRemainingPoints: null,
    requiredRemainingAveragePercent: null,
    outcome: "blocked",
    totals: { earnedPoints: 0, currentPossiblePoints: 0, remainingPossiblePoints: 0, finalPossiblePoints: 0, scenarioRemainingPoints: null },
    itemResults,
    formulas: [],
    assumptions: [],
  };
}

function normalize(value: string | null): string { return (value ?? "").trim().toLocaleLowerCase(); }

// V1 aggregate compatibility.
export type PointsPlanOutcome = "needed" | "secured" | "impossible" | "blocked";
export type PointsPlanResult = {
  status: "ready" | "blocked"; issues: string[]; actualPercent: number | null; minimumFinalPercent: number | null; maximumFinalPercent: number | null; hypotheticalFinalPercent: number | null; requiredRemainingPoints: number | null; requiredRemainingAveragePercent: number | null; outcome: PointsPlanOutcome; formulas: string[]; assumptions: string[]; discrepancy: { status: "not-provided" | "within-display-tolerance" | "different"; differencePercentagePoints: number | null };
};
export const LMS_DISPLAY_TOLERANCE_PERCENTAGE_POINTS = 0.05;

export function calculatePointsPlan(input: PointsPlannerDraft): PointsPlanResult {
  const parsed = pointsPlannerDraftSchema.safeParse(input);
  if (!parsed.success) return blockedV1([...new Set(parsed.error.issues.map((issue) => issue.message))]);
  const draft = parsed.data;
  const issues: string[] = [];
  if (!draft.simplePointsConfirmed) issues.push("Confirm that this course uses a points-based grading system.");
  if (draft.earnedPoints === null) issues.push("Enter points earned on graded work.");
  if (draft.gradedPossiblePoints === null || draft.gradedPossiblePoints <= 0) issues.push("Enter total possible points from graded work greater than zero.");
  if (draft.remainingPossiblePoints === null) issues.push("Enter total possible points from known remaining work, including zero when none remain.");
  if (draft.targetPercent === null) issues.push("Enter a target percentage from 0 to 100.");
  if (issues.length > 0) return blockedV1(issues);
  const earned = draft.earnedPoints!; const gradedPossible = draft.gradedPossiblePoints!; const remainingPossible = draft.remainingPossiblePoints!; const target = draft.targetPercent!; const totalPossible = gradedPossible + remainingPossible;
  const actual = earned / gradedPossible * 100; const minimum = earned / totalPossible * 100; const maximum = (earned + remainingPossible) / totalPossible * 100; const rawRequiredPoints = target / 100 * totalPossible - earned;
  let outcome: Exclude<PointsPlanOutcome, "blocked">; let requiredPoints: number | null; let requiredAverage: number | null;
  if (rawRequiredPoints <= 0) { outcome = "secured"; requiredPoints = 0; requiredAverage = remainingPossible > 0 ? 0 : null; }
  else if (remainingPossible === 0 || rawRequiredPoints > remainingPossible) { outcome = "impossible"; requiredPoints = rawRequiredPoints; requiredAverage = remainingPossible > 0 ? rawRequiredPoints / remainingPossible * 100 : null; }
  else { outcome = "needed"; requiredPoints = rawRequiredPoints; requiredAverage = rawRequiredPoints / remainingPossible * 100; }
  const hypothetical = draft.hypotheticalRemainingPoints === null ? null : (earned + draft.hypotheticalRemainingPoints) / totalPossible * 100;
  const difference = draft.lmsDisplayedPercent === null ? null : Math.abs(actual - draft.lmsDisplayedPercent);
  return { status: "ready", issues: [], actualPercent: actual, minimumFinalPercent: minimum, maximumFinalPercent: maximum, hypotheticalFinalPercent: hypothetical, requiredRemainingPoints: requiredPoints, requiredRemainingAveragePercent: requiredAverage, outcome, formulas: [`${format(earned)} ÷ ${format(gradedPossible)} × 100 = ${format(actual)}% current`, `${format(earned)} ÷ (${format(gradedPossible)} + ${format(remainingPossible)}) × 100 = ${format(minimum)}% minimum`, `(${format(earned)} + ${format(remainingPossible)}) ÷ ${format(totalPossible)} × 100 = ${format(maximum)}% maximum`, `${format(target)}% × ${format(totalPossible)} − ${format(earned)} = ${format(rawRequiredPoints)} points required`, ...(hypothetical === null ? [] : [`(${format(earned)} + ${format(draft.hypotheticalRemainingPoints!)}) ÷ ${format(totalPossible)} × 100 = ${format(hypothetical)}% hypothetical`])], assumptions: ["Only points entered here count toward the course total.", "Dropped, excused, replaced, curved, weighted, extra-credit, and unknown work are not modeled.", "Minimum assumes zero points on remaining work; maximum assumes every remaining point is earned."], discrepancy: { status: difference === null ? "not-provided" : difference > LMS_DISPLAY_TOLERANCE_PERCENTAGE_POINTS ? "different" : "within-display-tolerance", differencePercentagePoints: difference } };
}

function blockedV1(issues: string[]): PointsPlanResult { return { status: "blocked", issues, actualPercent: null, minimumFinalPercent: null, maximumFinalPercent: null, hypotheticalFinalPercent: null, requiredRemainingPoints: null, requiredRemainingAveragePercent: null, outcome: "blocked", formulas: [], assumptions: [], discrepancy: { status: "not-provided", differencePercentagePoints: null } }; }
function format(value: number): string { return value.toFixed(4).replace(/\.?0+$/, ""); }
