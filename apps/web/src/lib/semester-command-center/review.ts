import { isValidIsoDate, isValidTime, stableId } from "./schema";
import type { CourseMeeting, ReviewIssue, SemesterCommandCenterBackupV1, SemesterEvent, VisibleReminder } from "./types";

const WEEKDAY_ALIASES: Record<string, string> = {
  mon: "Mon",
  monday: "Mon",
  mo: "Mon",
  tue: "Tue",
  tues: "Tue",
  tuesday: "Tue",
  tu: "Tue",
  wed: "Wed",
  wednesday: "Wed",
  we: "Wed",
  thu: "Thu",
  thur: "Thu",
  thurs: "Thu",
  thursday: "Thu",
  th: "Thu",
  fri: "Fri",
  friday: "Fri",
  fr: "Fri",
  sat: "Sat",
  saturday: "Sat",
  sa: "Sat",
  sun: "Sun",
  sunday: "Sun",
  su: "Sun",
};

export function normalizeWeekday(value: string): string | undefined {
  return WEEKDAY_ALIASES[value.trim().toLowerCase()];
}

export function refreshIssues(model: SemesterCommandCenterBackupV1): SemesterCommandCenterBackupV1 {
  const resolvedIds = new Set(model.issues.filter((item) => item.resolved).map((item) => item.id));
  const issues: ReviewIssue[] = [];
  const courseIds = new Set(model.courses.filter((course) => course.code && course.title).map((course) => course.id));

  for (const course of model.courses) {
    if (!course.code || !course.title) issues.push(issue("course", course.id, "invalid", "Course details are incomplete", "Add both a course code and title."));
    for (const meeting of course.meetings) {
      const normalizedDays = meeting.days.map(normalizeWeekday);
      if (!meeting.days.length || normalizedDays.some((day) => !day) || !meeting.startTime || !meeting.endTime || !isValidTime(meeting.startTime) || !isValidTime(meeting.endTime)) {
        issues.push(issue("meeting", meeting.id, "invalid", "Class meeting is incomplete", `${course.code || course.title} needs recognized weekdays and valid times.`));
      } else if (meeting.startTime >= meeting.endTime) {
        issues.push(issue("meeting", meeting.id, "invalid", "Class meeting time is reversed", "The end time must be after the start time."));
      }
      const startsOn = meeting.startsOn || model.semester.startDate;
      const endsOn = meeting.endsOn || model.semester.endDate;
      if (!isValidIsoDate(startsOn) || !isValidIsoDate(endsOn) || startsOn > endsOn) issues.push(issue("meeting", meeting.id, "invalid", "Class meeting date range is invalid", "Use valid start and end dates in chronological order."));
      else if (startsOn < model.semester.startDate || endsOn > model.semester.endDate) issues.push(issue("meeting", meeting.id, "conflict", "Class meeting extends outside the semester", `${startsOn} through ${endsOn} exceeds the semester dates.`));
      if (meeting.needsReview) issues.push(issue("meeting", meeting.id, "needs-review", "Class meeting needs review", "The outside AI marked this recurring meeting as uncertain."));
    }
  }

  for (const event of model.events.filter((item) => item.approval !== "excluded")) {
    const missing: string[] = [];
    if (!event.title) missing.push("title");
    if (!event.startDate || !isValidIsoDate(event.startDate)) missing.push("valid date");
    if (event.type === "unknown") missing.push("recognized event type");
    if (!courseIds.has(event.courseId)) missing.push("course association");
    if (missing.length) issues.push(issue("event", event.id, "invalid", `${event.title || "Untitled event"} is incomplete`, `Add a ${missing.join(", ")}.`));
    if (!isValidTime(event.startTime) || !isValidTime(event.endTime) || (event.startTime && event.endTime && event.startTime >= event.endTime && (!event.endDate || event.endDate === event.startDate))) {
      issues.push(issue("event", event.id, "invalid", `${event.title || "Event"} has an invalid time`, "Use HH:MM and ensure the end is later than the start."));
    }
    if (event.endDate && (!isValidIsoDate(event.endDate) || (isValidIsoDate(event.startDate) && event.endDate < event.startDate))) {
      issues.push(issue("event", event.id, "invalid", `${event.title || "Event"} has an invalid end date`, "Use a valid end date on or after the start date."));
    }
    if (event.startDate && isValidIsoDate(event.startDate) && (event.startDate < model.semester.startDate || event.startDate > model.semester.endDate)) {
      issues.push(issue("event", event.id, "conflict", `${event.title} is outside the semester`, `${event.startDate} is not between ${model.semester.startDate} and ${model.semester.endDate}.`));
    }
    if (event.needsReview) issues.push(issue("event", event.id, "needs-review", `${event.title || "Event"} needs review`, event.conflictNotes || "The outside AI marked this information as uncertain."));
  }

  const activeEvents = model.events.filter((event) => event.approval !== "excluded");
  for (let leftIndex = 0; leftIndex < activeEvents.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < activeEvents.length; rightIndex += 1) {
      const left = activeEvents[leftIndex]; const right = activeEvents[rightIndex];
      if (isDuplicate(left, right)) {
        issues.push({ ...issue("event", left.id, "duplicate", `Possible duplicate: ${left.title}`, `This closely matches ${right.title} on ${right.startDate}.`), relatedIds: [right.id] });
      } else if (["exam", "final"].includes(left.type) && ["exam", "final"].includes(right.type) && eventsOverlap(left, right)) {
        issues.push({ ...issue("event", left.id, "conflict", "Exam or final time conflict", `${left.title} overlaps ${right.title}.`), relatedIds: [right.id] });
      }
    }
  }

  for (let courseIndex = 0; courseIndex < model.courses.length; courseIndex += 1) {
    const leftCourse = model.courses[courseIndex];
    for (let nextIndex = courseIndex + 1; nextIndex < model.courses.length; nextIndex += 1) {
      const rightCourse = model.courses[nextIndex];
      for (const left of leftCourse.meetings) for (const right of rightCourse.meetings) if (meetingsOverlap(left, right, model)) {
        issues.push({ ...issue("meeting", left.id, "conflict", "Recurring classes overlap", `${leftCourse.code} overlaps ${rightCourse.code}.`), relatedIds: [right.id] });
      }
    }
  }

  model.unresolved.forEach((detail, index) => issues.push(issue("course", model.courses[0]?.id || "semester", "unresolved", "Information remains unresolved", detail, index)));
  return { ...model, issues: issues.map((item) => resolvedIds.has(item.id) ? { ...item, resolved: true } : item) };
}

export function eventIssueKinds(model: SemesterCommandCenterBackupV1, eventId: string): Set<ReviewIssue["kind"]> {
  return new Set(model.issues.filter((item) => item.targetId === eventId && !item.resolved).map((item) => item.kind));
}

export function meetingIssueKinds(model: SemesterCommandCenterBackupV1, meetingId: string): Set<ReviewIssue["kind"]> {
  return new Set(model.issues.filter((item) => item.targetId === meetingId && !item.resolved).map((item) => item.kind));
}

export function hasBlockingEventIssues(model: SemesterCommandCenterBackupV1, eventId: string): boolean {
  const kinds = eventIssueKinds(model, eventId);
  return kinds.has("invalid") || kinds.has("duplicate") || kinds.has("conflict");
}

export function hasBlockingMeetingIssues(model: SemesterCommandCenterBackupV1, meetingId: string): boolean {
  const kinds = meetingIssueKinds(model, meetingId);
  return kinds.has("invalid") || kinds.has("conflict");
}

export function isMeetingStructurallyValid(meeting: CourseMeeting, model: SemesterCommandCenterBackupV1): boolean {
  const days = meeting.days.map(normalizeWeekday);
  const startsOn = meeting.startsOn || model.semester.startDate;
  const endsOn = meeting.endsOn || model.semester.classesEndDate || model.semester.endDate;
  return days.length > 0
    && days.every(Boolean)
    && Boolean(meeting.startTime)
    && Boolean(meeting.endTime)
    && isValidTime(meeting.startTime)
    && isValidTime(meeting.endTime)
    && meeting.startTime! < meeting.endTime!
    && isValidIsoDate(startsOn)
    && isValidIsoDate(endsOn)
    && startsOn <= endsOn
    && startsOn >= model.semester.startDate
    && endsOn <= model.semester.endDate;
}

export function readyEvents(model: SemesterCommandCenterBackupV1): SemesterEvent[] {
  return model.events.filter((event) => event.approval === "draft" && eventIssueKinds(model, event.id).size === 0);
}

export function approvedEvents(model: SemesterCommandCenterBackupV1): SemesterEvent[] {
  return model.events.filter((event) => event.approval === "approved" && eventIssueKinds(model, event.id).size === 0);
}

export function reminderDaysForEvent(model: SemesterCommandCenterBackupV1, event: SemesterEvent): number {
  return event.reminderDaysBefore === null ? 0 : event.reminderDaysBefore ?? (event.type === "final" ? model.semester.finalReminderDays : model.semester.standardReminderDays);
}

export function generateVisibleReminders(model: SemesterCommandCenterBackupV1): VisibleReminder[] {
  const eligible = new Set(["homework", "assignment", "project", "quiz", "exam", "final"]);
  return approvedEvents(model).flatMap((event) => {
    if (!eligible.has(event.type) || !event.startDate) return [];
    const days = reminderDaysForEvent(model, event);
    if (days <= 0) return [];
    const reminderDate = addDays(event.startDate, -days);
    if (reminderDate < model.semester.startDate) return [];
    const label = days === 7 ? "in one week" : days === 14 ? "in two weeks" : `in ${days} days`;
    return [{ id: `${event.id}-reminder-${days}`, sourceEventId: event.id, courseId: event.courseId, title: `Reminder: ${event.title} ${label}`, date: reminderDate, daysBefore: days }];
  });
}

export function exportWarnings(model: SemesterCommandCenterBackupV1): string[] {
  return approvedEvents(model).flatMap((event) => {
    const days = reminderDaysForEvent(model, event);
    if (days <= 0 || !["homework", "assignment", "project", "quiz", "exam", "final"].includes(event.type)) return [];
    return addDays(event.startDate, -days) < model.semester.startDate ? [`${event.title}: the ${days}-day reminder falls before the semester and was skipped.`] : [];
  });
}

function issue(targetType: ReviewIssue["targetType"], targetId: string, kind: ReviewIssue["kind"], title: string, detail: string, suffix = 0): ReviewIssue {
  return { id: stableId(`${targetType}:${targetId}:${kind}:${title}:${suffix}`), targetType, targetId, kind, title, detail, resolved: false };
}

function normalizedTitle(value: string): string { return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim(); }
function isDuplicate(left: SemesterEvent, right: SemesterEvent): boolean {
  if (left.courseId !== right.courseId || left.startDate !== right.startDate || left.type !== right.type) return false;
  const a = normalizedTitle(left.title); const b = normalizedTitle(right.title);
  if (a === b) return true;
  const leftTokens = new Set(a.split(" ").filter(Boolean)); const rightTokens = new Set(b.split(" ").filter(Boolean));
  const shared = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  return shared / Math.max(leftTokens.size, rightTokens.size, 1) >= 0.75;
}
function eventsOverlap(left: SemesterEvent, right: SemesterEvent): boolean {
  if (left.startDate !== right.startDate) return false;
  if (left.allDay || right.allDay || !left.startTime || !right.startTime) return true;
  const leftEnd = left.endTime || left.startTime; const rightEnd = right.endTime || right.startTime;
  return left.startTime < rightEnd && right.startTime < leftEnd;
}
function meetingsOverlap(left: CourseMeeting, right: CourseMeeting, model: SemesterCommandCenterBackupV1): boolean {
  if (!left.startTime || !left.endTime || !right.startTime || !right.endTime || !left.days.some((day) => right.days.includes(day))) return false;
  const leftStart = left.startsOn || model.semester.startDate; const leftEnd = left.endsOn || model.semester.endDate;
  const rightStart = right.startsOn || model.semester.startDate; const rightEnd = right.endsOn || model.semester.endDate;
  return leftStart <= rightEnd && rightStart <= leftEnd && left.startTime < right.endTime && right.startTime < left.endTime;
}

export function addDays(value: string, amount: number): string {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day)); date.setUTCDate(date.getUTCDate() + amount);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}
