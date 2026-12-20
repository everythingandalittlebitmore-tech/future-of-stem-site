import {
  contentHash,
  exportableCourseEvents,
  exportableCourseMeetings,
  findCourse,
  formatEventDate,
} from "./model";
import {
  courseOutputProfiles,
  gradeStatus,
  gradeWeightTotal,
  prepPlanForEvent,
  pressureWeeks,
  reminderPlanForEvent,
  sortedExportableEvents,
  studentActionPlan,
} from "./output-insights";
import { reviewSummary } from "./review";
import type { SemesterModel } from "./types";

export function exportMarkdown(model: SemesterModel): string {
  const summary = reviewSummary(model);
  const lines = [
    `# Future of STEM Semester Packet`,
    ``,
    `School: ${model.workspace.schoolName}`,
    `Term: ${model.workspace.termLabel}`,
    `Export readiness: ${summary.exportReady ? "Ready" : `${summary.blocking} blocking review item(s)`}`,
    `Packet version: ${contentHash(model)}`,
    `Workspace updated: ${model.workspace.updatedAt}`,
    ``,
    `> Future of STEM helps organize semester information. Confirm official Clemson details in Clemson systems before relying on final deadlines.`,
    ``,
    `## Student Action Plan`,
  ];

  for (const action of studentActionPlan(model)) {
    lines.push(`- ${action}`);
  }

  lines.push(
    ``,
    `## Weekly Schedule`,
  );

  for (const course of model.courses) {
    for (const meeting of exportableCourseMeetings(course)) {
      lines.push(
        `- ${course.code || course.title}: ${meeting.days.join("/")} ${meeting.startTime}-${meeting.endTime}, ${meeting.location || "location missing"} [${meeting.reviewState}]`,
      );
    }
  }

  const includedEvents = sortedExportableEvents(model);

  lines.push(``, `## Important Dates`);
  if (includedEvents.length === 0) {
    lines.push(`No dated items included.`);
  } else {
    for (const event of includedEvents) {
      const course = findCourse(model, event.courseId);
      lines.push(
        `- ${formatEventDate(event, model.workspace.timezone)} - ${course?.code ?? "Course"}: ${event.title} (${event.kind}, ${event.reviewState})`,
      );
    }
  }

  lines.push(``, `## Calendar Export Details`);
  if (includedEvents.length === 0) {
    lines.push(`No calendar items are included yet.`);
  } else {
    for (const event of includedEvents) {
      const course = findCourse(model, event.courseId);
      lines.push(
        `- ${course?.code ?? "Course"} / ${event.kind}: ${event.title} - reminder plan: ${reminderPlanForEvent(event)}; prep: ${prepPlanForEvent(event)}`,
      );
    }
  }

  const busyWeeks = pressureWeeks(model);
  lines.push(``, `## Semester Pressure Map`);
  if (busyWeeks.length === 0) {
    lines.push(`No heavy weeks detected from reviewed/exportable dates yet.`);
  } else {
    for (const week of busyWeeks) {
      const titles = week.items
        .map((event) => {
          const course = findCourse(model, event.courseId);
          return `${course?.code ?? "Course"} ${event.kind}: ${event.title}`;
        })
        .join("; ");
      lines.push(`- Week of ${week.week}: ${week.intensity} load, ${week.items.length} item(s) - ${titles}`);
    }
  }

  lines.push(``, `## Study Battle Plan`);
  if (includedEvents.length === 0) {
    lines.push(`No dated study blocks can be planned yet.`);
  } else {
    for (const event of includedEvents.slice(0, 8)) {
      const course = findCourse(model, event.courseId);
      lines.push(`- ${course?.code ?? "Course"} ${event.title}: ${prepPlanForEvent(event)}`);
    }
  }

  lines.push(
    ``,
    `## Class Profiles`,
  );

  for (const profile of courseOutputProfiles(model)) {
    const course = profile.course;
    lines.push(
      ``,
      `### ${course.code} - ${course.title}`,
      ``,
      `- Status: ${course.reviewState}`,
      `- Confidence: ${course.confidence ?? "not set"}`,
      `- Credits: ${course.credits}`,
      `- Instructor: ${course.instructor || "Needs review"}`,
      `- Source: ${course.sourceLabel}`,
      `- Export profile: ${profile.meetingCount} meeting(s), ${profile.dateCount} dated item(s), ${course.grading.length} grading weight(s)`,
      `- Grade readiness: ${profile.gradeStatus}`,
    );

    const meetings = exportableCourseMeetings(course);
    if (meetings.length > 0) {
      lines.push(`- Meetings:`);
      for (const meeting of meetings) {
        lines.push(
          `  - ${meeting.days.join("/")} ${meeting.startTime}-${meeting.endTime}, ${meeting.location || "location missing"} (${meeting.reviewState})`,
        );
      }
    } else {
      lines.push(`- Meetings: Missing`);
    }

    const events = exportableCourseEvents(model, course.id);
    if (events.length > 0) {
      lines.push(`- Dates:`);
      for (const event of events) {
        lines.push(
          `  - ${event.title} (${event.kind}): ${formatEventDate(event, model.workspace.timezone)} [${event.reviewState}]`,
        );
      }
    }

    if (course.grading.length > 0) {
      lines.push(`- Grading (${gradeWeightTotal(course)}% total):`);
      for (const item of course.grading) {
        lines.push(`  - ${item.label}: ${item.weight}%`);
      }
    }

    if (course.materials.length > 0) {
      lines.push(`- Materials: ${course.materials.join(", ")}`);
    }

    if (course.policies.length > 0) {
      lines.push(`- Notes and policies:`);
      for (const policy of course.policies) {
        lines.push(`  - ${policy}`);
      }
    }
  }

  lines.push(``, `## Grade Tracker Template`);
  const coursesWithGrades = model.courses.filter((course) => course.grading.length > 0);
  if (coursesWithGrades.length === 0) {
    lines.push(`No grading weights detected yet.`);
  } else {
    for (const course of coursesWithGrades) {
      const total = course.grading.reduce((sum, item) => sum + item.weight, 0);
      lines.push(``, `### ${course.code || course.title}`, ``, `Detected weight total: ${total}%`);
      lines.push(`Status: ${gradeStatus(course)}`);
      lines.push(`| Category | Weight | Score entered | Weighted points | Formula |`);
      lines.push(`| --- | ---: | ---: | ---: | --- |`);
      for (const item of course.grading) {
        lines.push(`| ${item.label} | ${item.weight}% |  |  | score * ${item.weight} / 100 |`);
      }
    }
  }

  lines.push(``, `## Review Board`);
  const openItems = model.reviewItems.filter((item) => item.status === "open");
  if (openItems.length === 0) {
    lines.push(`No review items.`);
  } else {
    for (const item of openItems) {
      lines.push(`- [${item.severity}] ${item.title}: ${item.reason}`);
    }
  }

  return `${lines.join("\n")}\n`;
}
