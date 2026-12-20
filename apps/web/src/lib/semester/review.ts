import type { CourseModel, ReviewItem, SemesterModel } from "./types";
import { isStartBeforeEnd } from "./validation";

function createReviewItem(
  input: Omit<ReviewItem, "status"> & { status?: ReviewItem["status"] },
): ReviewItem {
  return {
    status: "open",
    ...input,
  };
}

function courseReviewItems(course: CourseModel): ReviewItem[] {
  const items: ReviewItem[] = [];

  if (!course.code.trim()) {
    items.push(
      createReviewItem({
        id: `${course.id}-missing-code`,
        courseId: course.id,
        targetType: "course",
        targetId: course.id,
        field: "code",
        title: "Course code is missing",
        reason: "Exports need a stable course code so dates and packet sections are identifiable.",
        severity: "blocking",
      }),
    );
  }

  if (!course.title.trim()) {
    items.push(
      createReviewItem({
        id: `${course.id}-missing-title`,
        courseId: course.id,
        targetType: "course",
        targetId: course.id,
        field: "title",
        title: "Course title is missing",
        reason: "The packet can be drafted, but the course needs a title before final export.",
        severity: "blocking",
      }),
    );
  }

  if (!course.instructor.trim() || course.instructor === "TBD") {
    items.push(
      createReviewItem({
        id: `${course.id}-instructor`,
        courseId: course.id,
        targetType: "course",
        targetId: course.id,
        field: "instructor",
        title: "Instructor needs review",
        reason: "Students should confirm instructor details before relying on the course packet.",
        severity: "warning",
        suggestedValue: course.instructor || "Add instructor",
      }),
    );
  }

  if (course.meetings.length === 0) {
    items.push(
      createReviewItem({
        id: `${course.id}-meeting`,
        courseId: course.id,
        targetType: "course",
        targetId: course.id,
        field: "meeting",
        title: "Meeting pattern is missing",
        reason: "Calendar exports need days, times, and date range for class meetings.",
        severity: "blocking",
      }),
    );
  }

  for (const meeting of course.meetings) {
    if (meeting.days.length === 0) {
      items.push(
        createReviewItem({
          id: `${meeting.id}-days`,
          courseId: course.id,
          targetType: "meeting",
          targetId: meeting.id,
          field: "meeting-days",
          title: "Meeting days are missing",
          reason: `${course.code || course.title} has a meeting time but no days selected.`,
          severity: "blocking",
        }),
      );
    }

    if (!isStartBeforeEnd(meeting.startTime, meeting.endTime)) {
      items.push(
        createReviewItem({
          id: `${meeting.id}-time-order`,
          courseId: course.id,
          targetType: "meeting",
          targetId: meeting.id,
          field: "meeting-time",
          title: "Meeting time needs correction",
          reason: `${course.code || course.title} has a meeting end time that is not after the start time.`,
          severity: "blocking",
        }),
      );
    }

    if (meeting.reviewState !== "confirmed" && meeting.reviewState !== "ignored") {
      items.push(
        createReviewItem({
          id: `${meeting.id}-review`,
          courseId: course.id,
          targetType: "meeting",
          targetId: meeting.id,
          field: "meeting",
          title: "Meeting pattern needs confirmation",
          reason: `${course.code} ${meeting.days.join("/")} ${meeting.startTime}-${meeting.endTime} is still marked ${meeting.reviewState}.`,
          severity: "blocking",
        }),
      );
    }
  }

  if (course.reviewState !== "confirmed") {
    items.push(
      createReviewItem({
        id: `${course.id}-course-review`,
        courseId: course.id,
        targetType: "course",
        targetId: course.id,
        field: "course",
        title: "Course details need review",
        reason: `${course.code || course.title} is still marked ${course.reviewState}.`,
        severity: course.reviewState === "draft" ? "warning" : "blocking",
      }),
    );
  }

  return items;
}

export function buildReviewItems(model: SemesterModel): ReviewItem[] {
  const items = model.courses.flatMap(courseReviewItems);

  for (const event of model.events) {
    if (event.reviewState !== "confirmed" && event.reviewState !== "ignored") {
      const course = model.courses.find((item) => item.id === event.courseId);
      items.push(
        createReviewItem({
          id: `${event.id}-review`,
          courseId: event.courseId,
          targetType: "event",
          targetId: event.id,
          eventId: event.id,
          field: event.kind,
          title: `${event.title} needs review`,
          reason: `${course?.code ?? "Course"} ${event.kind} is ${event.reviewState}; confirm it before final calendar export.`,
          severity: event.kind === "exam" || event.kind === "final" ? "blocking" : "warning",
          suggestedValue: new Intl.DateTimeFormat("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: model.workspace.timezone,
          }).format(new Date(event.startsAt)),
        }),
      );
    }
  }

  return items;
}

export function isExportReady(model: SemesterModel): boolean {
  return model.reviewItems.every(
    (item) => item.status !== "open" || item.severity !== "blocking",
  );
}

export function reviewSummary(model: SemesterModel) {
  const openItems = model.reviewItems.filter((item) => item.status === "open");
  return {
    open: openItems.length,
    blocking: openItems.filter((item) => item.severity === "blocking").length,
    warnings: openItems.filter((item) => item.severity === "warning").length,
    confirmedCourses: model.courses.filter((course) => course.reviewState === "confirmed").length,
    totalCourses: model.courses.length,
    exportReady: isExportReady(model),
  };
}
