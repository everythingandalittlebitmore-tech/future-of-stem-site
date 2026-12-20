import { addDays, eventIssueKinds, isMeetingStructurallyValid, normalizeWeekday, reminderDaysForEvent } from "./review";
import type { CalendarExportPreferences, CalendarRecord, SemesterCommandCenterBackupV1, SemesterEvent } from "./types";

export const DEFAULT_CALENDAR_PREFERENCES: CalendarExportPreferences = {
  mode: "exclude-homework",
  homeworkCourseIds: [],
};

export function calendarPreferences(model: SemesterCommandCenterBackupV1): CalendarExportPreferences {
  return model.calendarPreferences || DEFAULT_CALENDAR_PREFERENCES;
}

export function isEventIncluded(model: SemesterCommandCenterBackupV1, event: SemesterEvent): boolean {
  if (event.approval !== "approved" || eventIssueKinds(model, event.id).size > 0) return false;
  if (event.calendarInclusion === "exclude") return false;
  if (event.calendarInclusion === "include") return true;
  if (event.type !== "homework") return true;
  const preferences = calendarPreferences(model);
  if (preferences.mode === "include-homework") return true;
  return preferences.mode === "custom" && preferences.homeworkCourseIds.includes(event.courseId);
}

export function includedEvents(model: SemesterCommandCenterBackupV1): SemesterEvent[] {
  return model.events.filter((event) => isEventIncluded(model, event));
}

export function buildCalendarRecords(model: SemesterCommandCenterBackupV1, includeReminders = true): CalendarRecord[] {
  const records: CalendarRecord[] = [];
  const noClassDates = model.semester.noClassDates || [];
  const classesEnd = model.semester.classesEndDate || model.semester.endDate;

  for (const course of model.courses) {
    for (const meeting of course.meetings) {
      if (model.issues.some((issue) => issue.targetId === meeting.id && !issue.resolved)) continue;
      if (!isMeetingStructurallyValid(meeting, model)) continue;
      const normalizedDays = meeting.days.map(normalizeWeekday).filter((day): day is string => Boolean(day));
      const startsOn = meeting.startsOn || model.semester.startDate;
      const endsOn = meeting.endsOn || classesEnd;
      records.push({
        id: meeting.id,
        sourceId: meeting.id,
        kind: "meeting",
        courseId: course.id,
        title: `${course.code || course.title}: Class`,
        description: "Recurring class meeting from the reviewed student schedule.",
        location: meeting.location,
        startDate: startsOn,
        startTime: meeting.startTime,
        endTime: meeting.endTime,
        allDay: false,
        busy: true,
        days: normalizedDays,
        recurrenceEndDate: endsOn,
        exclusionDates: [...noClassDates, ...(model.semester.scheduleOverrides || []).filter((override) => normalizedDays.includes(normalizeWeekday(override.replacesWeekday) || "")).map((override) => override.date)],
      });

      for (const override of model.semester.scheduleOverrides || []) {
        if (!normalizedDays.includes(normalizeWeekday(override.usesWeekday) || "")) continue;
        records.push({
          id: `${meeting.id}-override-${override.date}`,
          sourceId: meeting.id,
          kind: "meeting-override",
          courseId: course.id,
          title: `${course.code || course.title}: Class (${override.label})`,
          description: `Special university schedule: ${override.label}.`,
          location: meeting.location,
          startDate: override.date,
          startTime: meeting.startTime,
          endTime: meeting.endTime,
          allDay: false,
          busy: true,
        });
      }
    }
  }

  for (const event of includedEvents(model)) {
    const course = model.courses.find((item) => item.id === event.courseId);
    const timed = Boolean(event.startTime) && !event.allDay;
    const exactEnd = event.endTime;
    const markerEnd = timed && !exactEnd ? oneMinuteAfter(event.startDate, event.startTime!) : undefined;
    records.push({
      id: event.id,
      sourceId: event.id,
      kind: "event",
      courseId: event.courseId,
      title: `${course?.code || course?.title || "Course"}: ${event.title}`,
      description: event.description,
      location: event.location,
      startDate: event.startDate,
      endDate: event.endDate || markerEnd?.date || event.startDate,
      startTime: timed ? event.startTime : undefined,
      endTime: timed ? exactEnd || markerEnd?.time : undefined,
      allDay: !timed,
      busy: Boolean(exactEnd) && (event.type === "exam" || event.type === "final"),
      reminderDaysBefore: reminderDaysForEvent(model, event),
    });

    if (!includeReminders) continue;
    const days = reminderDaysForEvent(model, event);
    const reminderDate = addDays(event.startDate, -days);
    if (days <= 0 || reminderDate < model.semester.startDate) continue;
    records.push({
      id: `${event.id}-reminder-${days}`,
      sourceId: event.id,
      kind: "reminder",
      courseId: event.courseId,
      title: `Reminder: ${event.title} in ${days} day${days === 1 ? "" : "s"}`,
      startDate: reminderDate,
      allDay: true,
      busy: false,
    });
  }

  return records;
}

function oneMinuteAfter(date: string, time: string): { date: string; time: string } {
  const [hour, minute] = time.split(":").map(Number);
  const total = hour * 60 + minute + 1;
  if (total >= 24 * 60) return { date: addDays(date, 1), time: "00:00" };
  return { date, time: `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}` };
}

