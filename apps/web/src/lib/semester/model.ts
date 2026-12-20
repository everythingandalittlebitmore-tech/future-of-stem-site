import { demoSemester } from "./fixtures";
import { buildReviewItems } from "./review";
import type { AcademicEvent, CourseModel, SemesterModel } from "./types";

export function buildSemesterModel(source: SemesterModel = demoSemester): SemesterModel {
  const model = structuredClone(source);
  const decisions = model.workspace.reviewDecisions ?? {};
  model.reviewItems = buildReviewItems(model).map((item) => ({
    ...item,
    status: item.severity === "blocking" ? item.status : (decisions[item.id] ?? item.status),
  }));
  return model;
}

export function findCourse(model: SemesterModel, courseId: string): CourseModel | undefined {
  return model.courses.find((course) => course.id === courseId);
}

export function courseEvents(model: SemesterModel, courseId: string): AcademicEvent[] {
  return model.events.filter((event) => event.courseId === courseId);
}

export function exportableCourseMeetings(course: CourseModel) {
  return course.meetings.filter((meeting) => meeting.reviewState !== "ignored");
}

export function exportableEvents(model: SemesterModel) {
  return model.events.filter((event) => event.reviewState !== "ignored");
}

export function exportableCourseEvents(model: SemesterModel, courseId: string) {
  return courseEvents(model, courseId).filter((event) => event.reviewState !== "ignored");
}

export function formatEventDate(event: AcademicEvent, timezone = "America/New_York") {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timezone,
  }).format(new Date(event.startsAt));
}

export function contentHash(model: SemesterModel) {
  const stable = JSON.stringify({
    workspace: model.workspace,
    courses: model.courses,
    events: model.events,
    reviewItems: model.reviewItems.map((item) => ({
      id: item.id,
      status: item.status,
      severity: item.severity,
    })),
  });

  let hash = 0;
  for (let index = 0; index < stable.length; index += 1) {
    hash = (hash << 5) - hash + stable.charCodeAt(index);
    hash |= 0;
  }
  return `fos-${Math.abs(hash).toString(16)}`;
}
