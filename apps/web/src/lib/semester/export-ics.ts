import { createEvents, type EventAttributes } from "ics";
import { dateArrayFromIsoLocal, dateArrayFromLocalParts } from "./date-time";
import { exportableEvents, findCourse } from "./model";
import { isStartBeforeEnd, timeToMinutes } from "./validation";
import type { AcademicEvent, CourseMeeting, SemesterModel } from "./types";

export type IcsExportScope = "everything" | "classes" | "deadlines";

function toIcsDate(value: string): EventAttributes["start"] {
  return dateArrayFromIsoLocal(value);
}

const dayMap: Record<string, { rrule: string; index: number }> = {
  Mon: { rrule: "MO", index: 1 },
  Tue: { rrule: "TU", index: 2 },
  Wed: { rrule: "WE", index: 3 },
  Thu: { rrule: "TH", index: 4 },
  Fri: { rrule: "FR", index: 5 },
};

function parseDateOnly(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function formatDateOnly(value: Date) {
  return [
    value.getUTCFullYear(),
    String(value.getUTCMonth() + 1).padStart(2, "0"),
    String(value.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function addDays(value: Date, days: number) {
  const copy = new Date(value);
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

function meetingDayIndexes(meeting: CourseMeeting) {
  return new Set(meeting.days.map((day) => dayMap[day]?.index).filter((day): day is number => day !== undefined));
}

function firstMeetingDate(meeting: CourseMeeting) {
  const indexes = meetingDayIndexes(meeting);
  let cursor = parseDateOnly(meeting.startsOn);
  const end = parseDateOnly(meeting.endsOn);

  while (cursor <= end) {
    if (indexes.has(cursor.getUTCDay())) return formatDateOnly(cursor);
    cursor = addDays(cursor, 1);
  }

  return undefined;
}

function meetingOccurrenceCount(meeting: CourseMeeting) {
  const indexes = meetingDayIndexes(meeting);
  let cursor = parseDateOnly(meeting.startsOn);
  const end = parseDateOnly(meeting.endsOn);
  let count = 0;

  while (cursor <= end) {
    if (indexes.has(cursor.getUTCDay())) count += 1;
    cursor = addDays(cursor, 1);
  }

  return count;
}

function meetingDuration(meeting: CourseMeeting) {
  const start = timeToMinutes(meeting.startTime);
  const end = timeToMinutes(meeting.endTime);
  return start !== undefined && end !== undefined && end > start ? end - start : 50;
}

function classReminder(title: string): EventAttributes["alarms"] {
  return [
    {
      action: "display",
      description: `${title} starts in 15 minutes.`,
      trigger: { minutes: 15, before: true },
    },
  ];
}

function deadlineReminders(title: string): EventAttributes["alarms"] {
  return [
    {
      action: "display",
      description: `${title} is due in 2 days.`,
      trigger: { days: 2, before: true },
    },
    {
      action: "display",
      description: `${title} is due in 2 hours.`,
      trigger: { hours: 2, before: true },
    },
  ];
}

function meetingToIcs(model: SemesterModel, meeting: CourseMeeting): EventAttributes | undefined {
  if (meeting.reviewState !== "confirmed" || meeting.days.length === 0 || !isStartBeforeEnd(meeting.startTime, meeting.endTime)) {
    return undefined;
  }

  const course = findCourse(model, meeting.courseId);
  const byDay = meeting.days.map((day) => dayMap[day]?.rrule).filter(Boolean).join(",");
  const firstDate = firstMeetingDate(meeting);
  const count = meetingOccurrenceCount(meeting);
  if (!course || !byDay || !firstDate || count === 0) return undefined;

  const title = `${course.code || course.title}: Class meeting`;

  return {
    uid: `fos-${meeting.id}@futureofstem.org`,
    productId: "futureofstem.org/fos-semester-command-center",
    title,
    description: [
      `Course: ${course.code || course.title}`,
      `Review state: ${meeting.reviewState}`,
      `Timezone: ${model.workspace.timezone}`,
      "Recurring class meeting generated from the reviewed semester workspace.",
      "Confirm official Clemson information before relying on this calendar entry.",
    ].join("\n"),
    location: meeting.location,
    start: dateArrayFromLocalParts(firstDate, meeting.startTime),
    startInputType: "local",
    startOutputType: "local",
    duration: { minutes: meetingDuration(meeting) },
    recurrenceRule: `FREQ=WEEKLY;BYDAY=${byDay};COUNT=${count}`,
    status: "CONFIRMED",
    busyStatus: "BUSY",
    alarms: classReminder(title),
  };
}

function eventToIcs(model: SemesterModel, event: AcademicEvent): EventAttributes {
  const course = findCourse(model, event.courseId);
  const end = event.endsAt ? toIcsDate(event.endsAt) : undefined;

  const title = `${course?.code ?? "Course"}: ${event.title}`;
  const base = {
    uid: `fos-${event.id}@futureofstem.org`,
    productId: "futureofstem.org/fos-semester-command-center",
    title,
    description: [
      `Type: ${event.kind}`,
      `Review state: ${event.reviewState}`,
      `Timezone: ${model.workspace.timezone}`,
      event.notes,
      "Confirm official Clemson information before relying on this event.",
    ]
      .filter(Boolean)
      .join("\n"),
    location: event.location,
    start: toIcsDate(event.startsAt),
    startInputType: "local",
    startOutputType: "local",
    status: event.reviewState === "confirmed" ? "CONFIRMED" : "TENTATIVE",
    busyStatus: "BUSY",
    alarms: deadlineReminders(title),
  } satisfies Omit<EventAttributes, "end" | "duration">;

  if (end) {
    return { ...base, end };
  }

  return { ...base, duration: { minutes: 30 } };
}

export function exportIcs(model: SemesterModel, scope: IcsExportScope = "everything"): Promise<string> {
  const meetings =
    scope === "deadlines"
      ? []
      : model.courses.flatMap((course) =>
          course.meetings
            .map((meeting) => meetingToIcs(model, meeting))
            .filter((event): event is EventAttributes => Boolean(event)),
        );
  const deadlines = scope === "classes" ? [] : exportableEvents(model).map((event) => eventToIcs(model, event));
  const events = [...meetings, ...deadlines];

  return new Promise((resolve, reject) => {
    createEvents(events, { calName: `${model.workspace.schoolName} ${model.workspace.termLabel}` }, (error, value) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(value ?? "");
    });
  });
}
