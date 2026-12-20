export type ReviewState = "draft" | "needs_review" | "confirmed" | "ignored";

export type ReviewSeverity = "blocking" | "warning" | "info";

export type AcademicItemKind =
  | "class"
  | "exam"
  | "final"
  | "assignment"
  | "project"
  | "prep";

export type CourseMeeting = {
  id: string;
  courseId: string;
  days: string[];
  startTime: string;
  endTime: string;
  location: string;
  startsOn: string;
  endsOn: string;
  reviewState: ReviewState;
};

export type AcademicEvent = {
  id: string;
  courseId: string;
  kind: AcademicItemKind;
  title: string;
  startsAt: string;
  endsAt?: string;
  location?: string;
  notes?: string;
  reviewState: ReviewState;
};

export type CourseModel = {
  id: string;
  code: string;
  title: string;
  section?: string;
  credits: number;
  instructor: string;
  color: string;
  sourceLabel: string;
  sourceKind?: "manual" | "paste" | "file" | "sample";
  confidence?: "high" | "medium" | "low";
  extractedAt?: string;
  reviewState: ReviewState;
  meetings: CourseMeeting[];
  grading: { label: string; weight: number }[];
  materials: string[];
  policies: string[];
};

export type ReviewItem = {
  id: string;
  courseId?: string;
  targetType?: "course" | "meeting" | "event";
  targetId?: string;
  eventId?: string;
  field: string;
  title: string;
  reason: string;
  severity: ReviewSeverity;
  status: "open" | "confirmed" | "ignored";
  suggestedValue?: string;
};

export type ReviewDecision = "confirmed" | "ignored";

export type AskRequest = {
  id: string;
  topic: string;
  studentStatus: string;
  majorOrInterest: string;
  courseCode?: string;
  question: string;
  contactName: string;
  contactEmail: string;
  permissionToContact: boolean;
  status: "new" | "triaged" | "assigned" | "waiting_on_student" | "answered" | "closed" | "spam";
  createdAt: string;
};

export type SemesterModel = {
  workspace: {
    id: string;
    schoolId: string;
    schoolName: string;
    termLabel: string;
    timezone: string;
    updatedAt: string;
    reviewDecisions?: Record<string, ReviewDecision>;
  };
  courses: CourseModel[];
  events: AcademicEvent[];
  reviewItems: ReviewItem[];
};

export type ExportFormat = "markdown" | "csv" | "ics";
