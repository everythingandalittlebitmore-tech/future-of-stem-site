import type { Course, CourseMeeting, SemesterCommandCenterBackupV1, SemesterEvent, SourceReference } from "./types";

export function mergeAiPacketModels(
  current: SemesterCommandCenterBackupV1,
  incoming: SemesterCommandCenterBackupV1,
): SemesterCommandCenterBackupV1 {
  const courses = current.courses.map((course) => ({ ...course, meetings: [...course.meetings] }));
  const courseByKey = new Map(courses.map((course) => [courseKey(course), course]));
  const incomingCourseIds = new Map<string, string>();

  for (const candidate of incoming.courses) {
    const key = courseKey(candidate);
    const existing = courseByKey.get(key);
    if (!existing) {
      courses.push(candidate);
      courseByKey.set(key, candidate);
      incomingCourseIds.set(candidate.id, candidate.id);
      continue;
    }
    incomingCourseIds.set(candidate.id, existing.id);
    mergeCourse(existing, candidate);
  }

  const events = [...current.events];
  const eventKeys = new Map(events.map((event) => [eventKey(event), event]));
  for (const original of incoming.events) {
    const event = { ...original, courseId: incomingCourseIds.get(original.courseId) || original.courseId };
    const key = eventKey(event);
    const existing = eventKeys.get(key);
    if (!existing) {
      events.push(event);
      eventKeys.set(key, event);
      continue;
    }
    existing.sourceReferences = uniqueReferences([...existing.sourceReferences, ...event.sourceReferences]);
    existing.description ||= event.description;
    existing.location ||= event.location;
    existing.endDate ||= event.endDate;
    existing.endTime ||= event.endTime;
    existing.conflictNotes = uniqueText([existing.conflictNotes, event.conflictNotes]).join(" / ") || undefined;
    existing.needsReview = existing.needsReview || event.needsReview;
  }

  return {
    ...current,
    sources: uniqueBy([...current.sources, ...incoming.sources], (source) => source.id),
    courses,
    events,
    issues: [],
    unresolved: uniqueText([...current.unresolved, ...incoming.unresolved]),
  };
}

function mergeCourse(target: Course, incoming: Course): void {
  target.title ||= incoming.title;
  target.section ||= incoming.section;
  target.instructors = uniqueBy([...target.instructors, ...incoming.instructors], (item) => `${item.name.toLowerCase()}|${item.email?.toLowerCase() || ""}`);
  const meetings = [...target.meetings];
  const meetingKeys = new Set(meetings.map(meetingKey));
  for (const meeting of incoming.meetings) {
    const key = meetingKey(meeting);
    if (!meetingKeys.has(key)) {
      meetings.push({ ...meeting, courseId: target.id });
      meetingKeys.add(key);
    }
  }
  target.meetings = meetings;
  target.importantLinks = uniqueBy([...target.importantLinks, ...incoming.importantLinks], (item) => `${item.label.toLowerCase()}|${item.url}`);
  target.gradingCategories = uniqueBy([...target.gradingCategories, ...incoming.gradingCategories], (item) => `${item.label.toLowerCase()}|${item.weight ?? ""}`);
  target.policies = uniqueText([...target.policies, ...incoming.policies]);
  target.sourceReferences = uniqueReferences([...target.sourceReferences, ...incoming.sourceReferences]);
}

function courseKey(course: Course): string {
  return `${course.code.trim().toLowerCase()}|${course.title.trim().toLowerCase()}|${course.section?.trim().toLowerCase() || ""}`;
}

function meetingKey(meeting: CourseMeeting): string {
  return [
    [...meeting.days].sort().join(","),
    meeting.startTime || "",
    meeting.endTime || "",
    meeting.location?.trim().toLowerCase() || "",
    meeting.startsOn || "",
    meeting.endsOn || "",
  ].join("|");
}

function eventKey(event: SemesterEvent): string {
  return [
    event.courseId,
    event.title.trim().toLowerCase().replace(/\s+/g, " "),
    event.type,
    event.startDate,
    event.startTime || "",
    event.endDate || "",
    event.endTime || "",
  ].join("|");
}

function uniqueReferences(items: SourceReference[]): SourceReference[] {
  return uniqueBy(items, (item) => `${item.sourceId || ""}|${item.fileName.toLowerCase()}|${item.page || ""}|${item.snippet || ""}`);
}

function uniqueText(items: Array<string | undefined>): string[] {
  return uniqueBy(items.filter((item): item is string => Boolean(item?.trim())).map((item) => item.trim()), (item) => item.toLowerCase());
}

function uniqueBy<T>(items: T[], key: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const value = key(item);
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}
