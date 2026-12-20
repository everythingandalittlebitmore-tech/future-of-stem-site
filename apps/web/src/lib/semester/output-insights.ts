import {
  exportableCourseEvents,
  exportableCourseMeetings,
  exportableEvents,
  findCourse,
  formatEventDate,
} from "./model";
import { reviewSummary } from "./review";
import type { AcademicEvent, CourseModel, SemesterModel } from "./types";

export type PressureWeek = {
  week: string;
  items: AcademicEvent[];
  intensity: "moderate" | "heavy" | "critical";
};

export type CourseOutputProfile = {
  course: CourseModel;
  meetingCount: number;
  dateCount: number;
  gradeWeightTotal: number;
  gradeStatus: string;
  nextDate?: AcademicEvent;
};

function weekKey(value: string) {
  const date = new Date(value);
  const start = new Date(date);
  start.setDate(date.getDate() - start.getDay());
  return start.toISOString().slice(0, 10);
}

function intensityFor(count: number): PressureWeek["intensity"] {
  if (count >= 4) return "critical";
  if (count >= 3) return "heavy";
  return "moderate";
}

export function sortedExportableEvents(model: SemesterModel) {
  return exportableEvents(model).sort((first, second) => first.startsAt.localeCompare(second.startsAt));
}

export function pressureWeeks(model: SemesterModel) {
  const weeks = new Map<string, AcademicEvent[]>();

  for (const event of sortedExportableEvents(model)) {
    const key = weekKey(event.startsAt);
    weeks.set(key, [...(weeks.get(key) ?? []), event]);
  }

  return Array.from(weeks.entries())
    .map(([week, items]) => ({ week, items, intensity: intensityFor(items.length) }))
    .filter((item) => item.items.length >= 2)
    .sort((first, second) => second.items.length - first.items.length || first.week.localeCompare(second.week))
    .slice(0, 6);
}

export function gradeWeightTotal(course: CourseModel) {
  return course.grading.reduce((sum, item) => sum + item.weight, 0);
}

export function gradeStatus(course: CourseModel) {
  if (course.grading.length === 0) return "No grade weights detected";
  const total = gradeWeightTotal(course);
  if (total === 100) return "Ready for weighted grade tracking";
  if (total < 100) return `${100 - total}% of grading weight still missing`;
  return `${total - 100}% over 100%; review syllabus weights`;
}

export function courseOutputProfiles(model: SemesterModel): CourseOutputProfile[] {
  return model.courses.map((course) => {
    const dates = exportableCourseEvents(model, course.id).sort((first, second) =>
      first.startsAt.localeCompare(second.startsAt),
    );
    return {
      course,
      meetingCount: exportableCourseMeetings(course).length,
      dateCount: dates.length,
      gradeWeightTotal: gradeWeightTotal(course),
      gradeStatus: gradeStatus(course),
      nextDate: dates[0],
    };
  });
}

export function reminderPlanForEvent(event: AcademicEvent) {
  if (event.kind === "exam" || event.kind === "final") return "2 days before, 2 hours before";
  if (event.kind === "project") return "2 days before, 2 hours before";
  if (event.kind === "assignment") return "2 days before, 2 hours before";
  return "15 minutes before";
}

export function prepPlanForEvent(event: AcademicEvent) {
  if (event.kind === "final") return "Start 7 days out; schedule 3 review blocks plus a final formula/details check.";
  if (event.kind === "exam") return "Start 5 days out; schedule 2 review blocks and one practice pass.";
  if (event.kind === "project") return "Start 4 days out; define the deliverable, draft early, and leave one revision block.";
  if (event.kind === "assignment") return "Start 2 days out; reserve one work block and one submission check.";
  return "Review the item and confirm the exact expectation.";
}

export function studentActionPlan(model: SemesterModel) {
  const summary = reviewSummary(model);
  const actions: string[] = [];
  const nextDates = sortedExportableEvents(model).slice(0, 4);
  const incompleteGrades = model.courses.filter((course) => course.grading.length === 0 || gradeWeightTotal(course) !== 100);
  const busyWeeks = pressureWeeks(model);

  if (summary.blocking > 0) {
    actions.push(`Resolve ${summary.blocking} blocking Review Board item(s) before relying on final exports.`);
  }

  if (summary.warnings > 0) {
    actions.push(`Review ${summary.warnings} warning item(s); exports can work, but the packet should explain these caveats.`);
  }

  if (nextDates.length > 0) {
    const first = nextDates[0];
    const course = findCourse(model, first.courseId);
    actions.push(
      `Check the next dated item: ${course?.code ?? "Course"} ${first.title} on ${formatEventDate(first, model.workspace.timezone)}.`,
    );
  }

  if (busyWeeks.length > 0) {
    const first = busyWeeks[0];
    actions.push(`Plan ahead for the week of ${first.week}; ${first.items.length} exportable academic item(s) overlap.`);
  }

  if (incompleteGrades.length > 0) {
    actions.push(
      `Finish grade-weight review for ${incompleteGrades
        .slice(0, 3)
        .map((course) => course.code || course.title)
        .join(", ")}.`,
    );
  }

  if (actions.length === 0) {
    actions.push("Exports are ready. Import the ICS calendar, then use the grade tracker table as the weekly check-in.");
  }

  return actions.slice(0, 6);
}
