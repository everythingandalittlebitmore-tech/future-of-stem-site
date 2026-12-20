import { describe, expect, it } from "vitest";
import { exportCsv, __testSafeCell } from "@/lib/semester/export-csv";
import { exportIcs } from "@/lib/semester/export-ics";
import { exportMarkdown } from "@/lib/semester/export-markdown";
import { demoSemester } from "@/lib/semester/fixtures";
import { parseCourseImportText } from "@/lib/semester/import-text";
import { buildSemesterModel } from "@/lib/semester/model";
import { isExportReady } from "@/lib/semester/review";
import { isIsoDateTimeWithOffset } from "@/lib/semester/date-time";
import { eventInputSchema, importedCourseDraftSchema, importedEventDraftSchema } from "@/lib/semester/schemas";
import { isAllowedCourseImportFile } from "@/lib/uploads/policy";

function buildReviewedModel() {
  const source = structuredClone(demoSemester);
  source.courses = source.courses.map((course) => ({
    ...course,
    instructor: course.instructor || "Confirmed instructor",
    reviewState: "confirmed",
    meetings:
      course.meetings.length > 0
        ? course.meetings.map((meeting) => ({ ...meeting, reviewState: "confirmed" }))
        : [
            {
              id: `meet-${course.id}`,
              courseId: course.id,
              days: ["Mon"],
              startTime: "10:10",
              endTime: "11:00",
              location: "Confirmed room",
              startsOn: "2026-08-19",
              endsOn: "2026-12-04",
              reviewState: "confirmed" as const,
            },
          ],
  }));
  source.events = source.events.map((event) => ({ ...event, reviewState: "confirmed" }));
  return buildSemesterModel(source);
}

describe("semester model", () => {
  it("builds review items from the canonical model", () => {
    const model = buildSemesterModel();
    expect(model.reviewItems.length).toBeGreaterThan(0);
    expect(model.reviewItems.some((item) => item.severity === "blocking")).toBe(true);
  });

  it("does not mark the demo model export-ready before review", () => {
    expect(isExportReady(buildSemesterModel())).toBe(false);
  });

  it("does not treat skipped blocking review items as resolved decisions", () => {
    const source = structuredClone(demoSemester);
    source.courses = [source.courses.find((course) => course.id === "engr-1020")!];
    source.events = [];
    source.workspace.reviewDecisions = {
      "engr-1020-meeting": "ignored",
    };

    const model = buildSemesterModel(source);

    expect(model.reviewItems.find((item) => item.id === "engr-1020-meeting")?.status).toBe("open");
    expect(isExportReady(model)).toBe(false);
  });

  it("marks a fully reviewed model export-ready", () => {
    expect(isExportReady(buildReviewedModel())).toBe(true);
  });

  it("keeps invalid meeting times blocked", () => {
    const source = structuredClone(demoSemester);
    source.courses = [
      {
        ...source.courses[0],
        reviewState: "confirmed",
        meetings: [
          {
            ...source.courses[0].meetings[0],
            startTime: "11:00",
            endTime: "10:00",
            reviewState: "confirmed",
          },
        ],
      },
    ];
    source.events = [];

    const model = buildSemesterModel(source);

    expect(model.reviewItems.some((item) => item.id === "meet-math-2060-time-order")).toBe(true);
    expect(isExportReady(model)).toBe(false);
  });
});

describe("exports", () => {
  it("exports markdown from the normalized model", () => {
    const markdown = exportMarkdown(buildReviewedModel());
    expect(markdown).toContain("Future of STEM Semester Packet");
    expect(markdown).toContain("Packet version: fos-");
    expect(markdown).toContain("## Student Action Plan");
    expect(markdown).toContain("## Weekly Schedule");
    expect(markdown).toContain("## Important Dates");
    expect(markdown).toContain("## Calendar Export Details");
    expect(markdown).toContain("## Semester Pressure Map");
    expect(markdown).toContain("## Study Battle Plan");
    expect(markdown).toContain("## Grade Tracker Template");
    expect(markdown).toContain("MATH 2060");
    expect(markdown).toContain("Exams: 45%");
    expect(markdown).toContain("score * 45 / 100");
    expect(markdown).toContain("Confirm final exam time");
  });

  it("exports csv and neutralizes spreadsheet formula injection", () => {
    const csv = exportCsv(buildReviewedModel());
    expect(csv).toContain("record_type");
    expect(csv).toContain("start_date,start_time,end_date,end_time,timezone,days,is_recurring");
    expect(csv).toContain("MATH 2060: Class meeting");
    expect(csv).toContain("grade_weight");
    expect(csv).toContain("grade_summary");
    expect(csv).toContain("weight=45");
    expect(csv).toContain("weighted_points_formula");
    expect(csv).toContain("=IF(R");
    expect(csv).toContain("=SUMIFS(S:S");
    expect(csv).toContain("2 days before, 2 hours before");
    expect(__testSafeCell("=IMPORTXML(A1)")).toBe("'=IMPORTXML(A1)");
    expect(__testSafeCell("\t=IMPORTXML(A1)")).toBe("'\t=IMPORTXML(A1)");
    expect(__testSafeCell("  @cmd")).toBe("'  @cmd");
    expect(__testSafeCell("line 1\r\nline 2")).toBe("line 1 line 2");
  });

  it("exports ics calendar data", async () => {
    const ics = await exportIcs(buildReviewedModel());
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("VEVENT");
    expect(ics).toContain("futureofstem.org");
    expect(ics).toContain("MATH 2060: Class meeting");
    expect(ics).toContain("DTSTART:20260819T090500");
    expect(ics).toContain("RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR;COUNT=");
    expect(ics).toContain("Timezone: America/New_York");
    expect(ics).toContain("MATH 2060: Exam 1");
    expect(ics).toContain("DTSTART:20260918T090500");
    expect(ics).toContain("BEGIN:VALARM");
    expect(ics).toContain("TRIGGER:-PT15M");
  });

  it("exports scoped calendar files for classes or deadlines", async () => {
    const classesOnly = await exportIcs(buildReviewedModel(), "classes");
    const deadlinesOnly = await exportIcs(buildReviewedModel(), "deadlines");

    expect(classesOnly).toContain("Class meeting");
    expect(classesOnly).not.toContain("Exam 1");
    expect(deadlinesOnly).toContain("Exam 1");
    expect(deadlinesOnly).not.toContain("Class meeting");
  });

  it("keeps ignored meetings and events out of every final export", async () => {
    const model = buildReviewedModel();
    model.courses[0].meetings.push({
      id: "ignored-meeting",
      courseId: model.courses[0].id,
      days: ["Tue"],
      startTime: "12:00",
      endTime: "12:50",
      location: "Ignored Room",
      startsOn: "2026-08-19",
      endsOn: "2026-12-04",
      reviewState: "ignored",
    });
    model.events.push({
      id: "ignored-event",
      courseId: model.courses[0].id,
      kind: "assignment",
      title: "Ignored assignment",
      startsAt: "2026-09-20T17:00:00-04:00",
      reviewState: "ignored",
    });

    expect(exportMarkdown(model)).not.toContain("Ignored");
    expect(exportCsv(model)).not.toContain("Ignored");
    expect(await exportIcs(model)).not.toContain("Ignored");
  });
});

describe("course import drafts", () => {
  it("normalizes compact course codes and extracts meetings/events", () => {
    const draft = parseCourseImportText(
      "CHEM1010 - General Chemistry\nInstructor: Dr. Chen\nCredits: 4\nMWF 10:10-11:00 Hunter Hall\nExam 1 September 21 at 10:10am",
    );

    expect(draft.code).toBe("CHEM 1010");
    expect(draft.instructor).toBe("Dr. Chen");
    expect(draft.meeting?.days).toEqual(["Mon", "Wed", "Fri"]);
    expect(draft.events[0]?.kind).toBe("exam");
  });

  it("extracts meetings with en-dash time ranges", () => {
    const draft = parseCourseImportText("CHEM 1010\nMWF 10:10–11:00 Hunter Hall");

    expect(draft.meeting?.days).toEqual(["Mon", "Wed", "Fri"]);
    expect(draft.meeting?.startTime).toBe("10:10");
    expect(draft.meeting?.endTime).toBe("11:00");
  });

  it("parses common Clemson day variants and winter timezone offsets", () => {
    expect(parseCourseImportText("BIOL 1100\nTue/Thu 09:30-10:45 Long Hall").meeting?.days).toEqual(["Tue", "Thu"]);
    expect(parseCourseImportText("CHEM 1010\nTuTh 11:00-12:15 Hunter Hall").meeting?.days).toEqual(["Tue", "Thu"]);
    expect(parseCourseImportText("MATH 1060\nM/W/F 08:00-08:50 Martin Hall").meeting?.days).toEqual([
      "Mon",
      "Wed",
      "Fri",
    ]);

    const draft = parseCourseImportText("MATH 1060\nFinal December 10 at 8am");
    expect(draft.events[0]?.startsAt).toContain("2026-12-10T08:00:00-05:00");
  });

  it("parses numeric dates and records confidence warnings for assumed values", () => {
    const draft = parseCourseImportText("CHEM 1010\nExam 1 9/21 at 10:10");

    expect(draft.events[0]?.startsAt).toContain("2026-09-21T22:10:00-04:00");
    expect(draft.events[0]?.notes).toContain("Year was not found");
    expect(draft.events[0]?.notes).toContain("PM was assumed");
  });

  it("rejects tampered imported event date strings", () => {
    const parsed = importedCourseDraftSchema.safeParse({
      code: "CHEM 1010",
      title: "General Chemistry",
      credits: 4,
      instructor: "Dr. Chen",
      grading: [],
      materials: [],
      policies: [],
      events: [
        {
          kind: "exam",
          title: "Exam 1",
          startsAt: "javascript:alert(1)",
          reviewState: "needs_review",
        },
      ],
      warnings: [],
    });

    expect(parsed.success).toBe(false);
  });

  it("rejects impossible imported and edited event dates", () => {
    expect(isIsoDateTimeWithOffset("2026-02-30T10:00:00-04:00")).toBe(false);
    expect(isIsoDateTimeWithOffset("2026-09-21T10:00:00-99:99")).toBe(false);
    expect(importedEventDraftSchema.safeParse({
      kind: "exam",
      title: "Exam 1",
      startsAt: "2026-09-21T10:00:00-04:00",
      endsAt: "2026-09-21T09:00:00-04:00",
      reviewState: "needs_review",
    }).success).toBe(false);
    expect(eventInputSchema.safeParse({
      eventId: "event-test",
      kind: "exam",
      title: "Exam 1",
      date: "2026-02-30",
      time: "10:00",
    }).success).toBe(false);
  });

  it("rejects imported events that try to bypass review", () => {
    const parsed = importedCourseDraftSchema.safeParse({
      code: "CHEM 1010",
      title: "General Chemistry",
      credits: 4,
      instructor: "Dr. Chen",
      grading: [],
      materials: [],
      policies: [],
      events: [
        {
          kind: "exam",
          title: "Exam 1",
          startsAt: "2026-09-21T10:10:00-04:00",
          reviewState: "confirmed",
        },
      ],
      warnings: [],
    });

    expect(parsed.success).toBe(false);
  });

  it("rejects imported meetings without days or forward time", () => {
    const baseDraft = {
      code: "CHEM 1010",
      title: "General Chemistry",
      credits: 4,
      instructor: "Dr. Chen",
      grading: [],
      materials: [],
      policies: [],
      events: [],
      warnings: [],
    };

    expect(
      importedCourseDraftSchema.safeParse({
        ...baseDraft,
        meeting: { days: [], startTime: "10:00", endTime: "11:00", location: "Hunter Hall" },
      }).success,
    ).toBe(false);
    expect(
      importedCourseDraftSchema.safeParse({
        ...baseDraft,
        meeting: { days: ["Mon"], startTime: "11:00", endTime: "10:00", location: "Hunter Hall" },
      }).success,
    ).toBe(false);
  });

  it("leaves missing course codes unresolved for Review Board blockers", () => {
    const draft = parseCourseImportText("General chemistry\nMon 10:10-11:00 Hunter Hall");

    expect(draft.code).toBe("");
    expect(draft.warnings).toContain("Course code was not detected.");
  });

  it("allows local syllabus upload files that the extraction route supports", () => {
    expect(isAllowedCourseImportFile({ name: "course.csv", type: "text/csv", size: 1024 })).toBe(true);
    expect(isAllowedCourseImportFile({ name: "syllabus.pdf", type: "application/pdf", size: 1024 })).toBe(true);
    expect(
      isAllowedCourseImportFile({
        name: "syllabus.docx",
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        size: 1024,
      }),
    ).toBe(true);
    expect(isAllowedCourseImportFile({ name: "course.txt", type: "text/plain", size: 3 * 1024 * 1024 })).toBe(false);
  });
});
