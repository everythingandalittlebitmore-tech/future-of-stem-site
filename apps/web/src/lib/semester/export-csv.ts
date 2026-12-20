import { stringify } from "csv-stringify/sync";
import { exportableCourseMeetings, exportableEvents, findCourse } from "./model";
import { gradeStatus, gradeWeightTotal, prepPlanForEvent, reminderPlanForEvent } from "./output-insights";
import type { SemesterModel } from "./types";

function safeCell(value: string | number | undefined) {
  const stringValue = String(value ?? "").replace(/[\r\n]+/g, " ");
  return /^[\s\x00-\x1f]*[=+\-@]/.test(stringValue) ? `'${stringValue}` : stringValue;
}

function safeRow(values: (string | number | undefined)[]) {
  return values.map(safeCell);
}

function trustedFormula(value: string) {
  return value.replace(/[\r\n]+/g, " ");
}

function spreadsheetRowNumber(rows: unknown[][]) {
  return rows.length + 1;
}

function dateParts(value: string | undefined) {
  const match = value?.match(/^(\d{4}-\d{2}-\d{2})T((?:[01]\d|2[0-3]):[0-5]\d)/);

  return {
    date: match?.[1] ?? "",
    time: match?.[2] ?? "",
  };
}

export function exportCsv(model: SemesterModel): string {
  const rows = [
    [
      "record_type",
      "course_code",
      "course_title",
      "title",
      "kind",
      "start_date",
      "start_time",
      "end_date",
      "end_time",
      "timezone",
      "days",
      "is_recurring",
      "location",
      "review_state",
      "source",
      "notes",
      "weight_percent",
      "score_entered",
      "weighted_points_formula",
      "calendar_alarm",
      "student_action",
      "quality_flag",
    ],
  ];

  for (const course of model.courses) {
    rows.push(
      safeRow([
        "course",
        course.code,
        course.title,
        course.title,
        "",
        "",
        "",
        "",
        "",
        model.workspace.timezone,
        "",
        "false",
        "",
        course.reviewState,
        course.sourceLabel,
        "",
        "",
        "",
        "",
        "",
        gradeStatus(course),
        course.confidence ?? "",
      ]),
    );

    for (const meeting of exportableCourseMeetings(course)) {
      rows.push(
        safeRow([
          "meeting",
          course.code,
          course.title,
          `${course.code || course.title}: Class meeting`,
          "class",
          meeting.startsOn,
          meeting.startTime,
          meeting.endsOn,
          meeting.endTime,
          model.workspace.timezone,
          meeting.days.join("/"),
          "true",
          meeting.location,
          meeting.reviewState,
          course.sourceLabel,
          "",
          "",
          "",
          "",
          "15 minutes before class",
          "Confirm room and recurring meeting range before importing classes-only ICS.",
          meeting.reviewState,
        ]),
      );
    }

    for (const grade of course.grading) {
      const rowNumber = spreadsheetRowNumber(rows);
      rows.push([
        ...safeRow([
          "grade_weight",
          course.code,
          course.title,
          grade.label,
          "grading",
          "",
          "",
          "",
          "",
          model.workspace.timezone,
          "",
          "false",
          "",
          course.reviewState,
          course.sourceLabel,
          `weight=${grade.weight}; enter a 0-100 score in score_entered`,
          grade.weight,
          "",
        ]),
        trustedFormula(`=IF(R${rowNumber}="","",ROUND((R${rowNumber}*Q${rowNumber})/100,2))`),
        ...safeRow([
          "",
          "Enter each score as it comes in; weighted points update after spreadsheet import.",
          gradeWeightTotal(course) === 100 ? "ready" : "review_weights",
        ]),
      ]);
    }

    if (course.grading.length > 0) {
      const rowNumber = spreadsheetRowNumber(rows);
      rows.push([
        ...safeRow([
          "grade_summary",
          course.code,
          course.title,
          `${course.code || course.title}: Weighted grade summary`,
          "grading",
          "",
          "",
          "",
          "",
          model.workspace.timezone,
          "",
          "false",
          "",
          course.reviewState,
          course.sourceLabel,
          "Spreadsheet formula totals weighted points from the category rows above.",
          "",
          "",
        ]),
        trustedFormula(`=SUMIFS(S:S,B:B,B${rowNumber},A:A,"grade_weight")`),
        "",
        gradeStatus(course),
        gradeWeightTotal(course) === 100 ? "ready" : "review_weights",
      ]);
    }
  }

  for (const event of exportableEvents(model)) {
    const course = findCourse(model, event.courseId);
    const start = dateParts(event.startsAt);
    const end = dateParts(event.endsAt);

    rows.push(
      safeRow([
        "event",
        course?.code,
        course?.title,
        event.title,
        event.kind,
        start.date,
        start.time,
        end.date,
        end.time,
        model.workspace.timezone,
        "",
        "false",
        event.location,
        event.reviewState,
        course?.sourceLabel,
        event.notes,
        "",
        "",
        "",
        reminderPlanForEvent(event),
        prepPlanForEvent(event),
        event.reviewState === "confirmed" ? "ready" : "review",
      ]),
    );
  }

  return stringify(rows);
}

export const __testSafeCell = safeCell;
