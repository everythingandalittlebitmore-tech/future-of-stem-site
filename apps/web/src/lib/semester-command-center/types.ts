export const EVENT_TYPES = [
  "homework", "assignment", "quiz", "lab", "project", "presentation", "exam", "final", "milestone",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];
export type FileClassification = "syllabus" | "schedule" | "other";
export type FileStatus = "ready" | "extracting" | "text-extracted" | "visual-required" | "warning" | "failed";
export type ApprovalState = "draft" | "approved" | "excluded";
export type IssueKind = "needs-review" | "duplicate" | "conflict" | "invalid" | "unresolved";
export type EventImportance = "routine" | "major" | "extra-credit" | "unknown";
export type CalendarInclusionMode = "exclude-homework" | "include-homework" | "custom";

export interface ScheduleOverride { date: string; usesWeekday: string; replacesWeekday: string; label: string }

export interface SemesterSettings {
  schoolId?: string;
  school: string;
  termName: string;
  startDate: string;
  classesEndDate?: string;
  finalsStartDate?: string;
  endDate: string;
  timeZone: string;
  standardReminderDays: number;
  finalReminderDays: number;
  noClassDates?: string[];
  scheduleOverrides?: ScheduleOverride[];
  presetSourceUrl?: string;
  presetVerifiedAt?: string;
}

export interface SourceSummary { id: string; fileName: string; mimeType: string; size: number; pageCount?: number; classification: FileClassification; status: FileStatus; warning?: string }
export interface SourceReference { sourceId?: string; fileName: string; page?: number; snippet?: string }
export interface Instructor { name: string; email?: string; officeHours?: string }

export interface CourseMeeting {
  id: string; courseId: string; days: string[]; startTime?: string; endTime?: string; location?: string;
  startsOn?: string; endsOn?: string; needsReview: boolean; sourceReferences: SourceReference[];
}

export interface Course {
  id: string; code: string; title: string; section?: string; color: string; instructors: Instructor[];
  meetings: CourseMeeting[]; importantLinks: Array<{ label: string; url: string }>;
  gradingCategories: Array<{ label: string; weight?: number }>; policies: string[]; sourceReferences: SourceReference[];
}

export interface SemesterEvent {
  id: string; courseId: string; title: string; type: EventType | "unknown"; originalType?: string; description?: string;
  startDate: string; startTime?: string; endDate?: string; endTime?: string; allDay: boolean; location?: string;
  recurrence?: string; reminderDaysBefore?: number | null; importance?: EventImportance; gradeWeightPercent?: number;
  isExtraCredit?: boolean; calendarInclusion?: "default" | "include" | "exclude";
  confidence: "high" | "medium" | "low"; needsReview: boolean; conflictNotes?: string;
  approval: ApprovalState; sourceReferences: SourceReference[];
}

export interface ReviewIssue {
  id: string; targetType: "event" | "meeting" | "course"; targetId: string; kind: IssueKind;
  title: string; detail: string; relatedIds?: string[]; resolved: boolean;
}

export interface CalendarExportPreferences { mode: CalendarInclusionMode; homeworkCourseIds: string[] }

export interface SemesterCommandCenterBackupV1 {
  schemaVersion: 1; generatedAt: string; semester: SemesterSettings; sources: SourceSummary[]; courses: Course[];
  events: SemesterEvent[]; issues: ReviewIssue[]; unresolved: string[]; calendarPreferences?: CalendarExportPreferences;
}

export interface SchoolPresetTerm {
  id: string; label: string; classesStart: string; classesEnd: string; finalsStart: string; finalsEnd: string;
  noClassDates: string[]; scheduleOverrides: ScheduleOverride[]; sourceUrl: string; verifiedAt: string;
}
export interface SchoolPreset { id: string; name: string; shortName: string; timeZone: string; terms: SchoolPresetTerm[] }

export interface CalendarRecord {
  id: string; sourceId: string; kind: "meeting" | "event" | "reminder" | "meeting-override"; courseId: string;
  title: string; description?: string; location?: string; startDate: string; endDate?: string; startTime?: string;
  endTime?: string; allDay: boolean; busy: boolean; days?: string[]; recurrenceEndDate?: string;
  exclusionDates?: string[]; reminderDaysBefore?: number;
}

export interface GoogleCalendarSyncResult {
  calendarId: string; calendarUrl: string; created: number; updated: number; removed: number; skipped: number;
  failed: Array<{ id: string; message: string }>;
}

export interface ImportDiagnostic { path: string; message: string; severity: "warning" | "error" }
export interface SemesterImportResult {
  model: SemesterCommandCenterBackupV1; diagnostics: ImportDiagnostic[]; ignoredFields: string[];
  rekeyedIds: Array<{ path: string; originalId: string; replacementId: string }>; rawJson: string;
}

export interface PromptEvaluationCase {
  id: string; category: string; privateSource: boolean; expectedCourseCount: number; expectedMeetingCount: number;
  expectedEventCount: number; expectedExclusions: string[]; expectedUnresolved: string[];
}
export interface PromptEvaluationResult {
  caseId: string; promptVersion: string; provider: string; model: string; testedAt: string; run: number;
  syntacticallyImportable: boolean; precision: number; recall: number; meetingAccuracy: number;
  inventedFactCount: number; unsupportedTimeCount: number; missingEvidenceCount: number; limitations: string[];
}

export interface ProcessedFile extends SourceSummary { file: File; extractedText: string }
export type AiHandoffMode = "gemini" | "duck";
export interface AiPacketProgress { phase: "preparing" | "copying" | "rendering" | "packaging" | "verifying" | "ready"; completed: number; total: number; label: string }
export interface AiPacketSourceRange { sourceId: string; fileName: string; classification: FileClassification; firstSourcePage: number; lastSourcePage: number }
export interface AiPacketPart { id: string; fileName: string; blob: Blob; pageCount: number; partNumber: number; partCount: number; sourcePageStart: number; sourcePageEnd: number; sourceRanges: AiPacketSourceRange[] }
export interface AiPacketBundleResult { mode: AiHandoffMode; parts: AiPacketPart[]; totalSourcePages: number; generatedAt: string; warnings: string[] }
export interface VisibleReminder { id: string; sourceEventId: string; courseId: string; title: string; date: string; daysBefore: number }

