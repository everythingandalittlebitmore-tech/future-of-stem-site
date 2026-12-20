import type { SemesterCommandCenterBackupV1 } from "@/lib/semester-command-center/types";

export function buildSemesterModel(overrides: Partial<SemesterCommandCenterBackupV1> = {}): SemesterCommandCenterBackupV1 {
  const model: SemesterCommandCenterBackupV1 = {
    schemaVersion: 1,
    generatedAt: "2026-07-13T12:00:00.000Z",
    semester: { school: "Example University", termName: "Fall 2026", startDate: "2026-08-24", endDate: "2026-12-18", timeZone: "America/New_York", standardReminderDays: 7, finalReminderDays: 14 },
    sources: [{ id: "source-1", fileName: "sample-syllabus.txt", mimeType: "text/plain", size: 1200, pageCount: 1, classification: "syllabus", status: "text-extracted" }],
    courses: [{
      id: "course-1", code: "CPSC 1010", title: "Introduction to Computing", section: "001", color: "#006b63",
      instructors: [{ name: "Dr. Example", email: "example@university.edu", officeHours: "Tuesday 2-4 PM" }],
      meetings: [{ id: "meeting-1", courseId: "course-1", days: ["Mon", "Wed"], startTime: "10:00", endTime: "10:50", location: "Science 101", startsOn: "2026-08-24", endsOn: "2026-12-09", needsReview: false, sourceReferences: [{ fileName: "sample-syllabus.txt", page: 1 }] }],
      importantLinks: [{ label: "Course site", url: "https://example.edu/course" }], gradingCategories: [{ label: "Assignments", weight: 40 }, { label: "Final", weight: 30 }], policies: ["Late work requires instructor approval."], sourceReferences: [{ fileName: "sample-syllabus.txt", page: 1 }],
    }],
    events: [
      { id: "event-assignment", courseId: "course-1", title: "Assignment, paths; and \\ escaping", type: "assignment", description: "Line one\nLine two", startDate: "2026-09-14", allDay: true, confidence: "high", needsReview: false, approval: "approved", sourceReferences: [{ fileName: "sample-syllabus.txt", page: 1 }] },
      { id: "event-exam", courseId: "course-1", title: "Midterm", type: "exam", startDate: "2026-11-02", startTime: "09:30", endTime: "10:45", allDay: false, confidence: "high", needsReview: false, approval: "approved", sourceReferences: [{ fileName: "sample-syllabus.txt", page: 1 }] },
      { id: "event-final", courseId: "course-1", title: "Final exam", type: "final", startDate: "2026-12-14", startTime: "15:30", endTime: "18:00", allDay: false, confidence: "high", needsReview: false, approval: "approved", sourceReferences: [{ fileName: "sample-syllabus.txt", page: 1 }] },
    ],
    issues: [],
    unresolved: [],
  };
  return { ...model, ...overrides, semester: { ...model.semester, ...overrides.semester } };
}

export const aiResponse = {
  courses: [{ id: "duplicate", code: "CPSC 1010", title: "Intro", instructors: [], meetings: [{ id: "meeting", days: ["Mon"], startTime: "10:00", endTime: "10:50" }] }, { id: "duplicate", code: "MATH 1060", title: "Calculus", instructors: [], meetings: [{ id: "meeting", days: ["Tue"], startTime: "11:00", endTime: "12:15" }] }],
  events: [{ id: "same-event", courseId: "duplicate", title: "Homework 1", type: "assignment", startDate: "2026-09-14", allDay: true }, { id: "same-event", courseId: "duplicate", title: "Mystery", type: "reading", startDate: "2026-09-15", allDay: true, extraEventField: true }],
  unresolved: ["Confirm the second course association."],
  extraRootField: "ignored",
};
