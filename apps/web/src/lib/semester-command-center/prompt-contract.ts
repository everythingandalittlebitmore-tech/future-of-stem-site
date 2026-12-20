import type { AiHandoffMode, SemesterSettings } from "./types";

export const PROMPT_VERSION = "semester-extraction-v4";

export function buildProviderPrompt(mode: AiHandoffMode, partNumber = 1, partCount = 1, semester?: SemesterSettings): string {
  const packet = mode === "duck" && partCount > 1
    ? `This is source packet ${partNumber} of ${partCount}. Analyze only this packet and return a self-contained partial object; the app will merge packet results.`
    : "Analyze the complete attached Semester Command Center PDF.";
  const target = semester ? `Target semester: ${semester.school}, ${semester.termName}, ${semester.startDate} through ${semester.endDate}, ${semester.timeZone}.` : "Use the target semester printed in the packet.";
  return [
    `PROMPT VERSION: ${PROMPT_VERSION}`,
    packet,
    target,
    "Do not ask me what I want. Begin now and return exactly one complete JSON object with top-level keys courses, events, and unresolved. No greeting, explanation, Markdown, or code fences.",
    "PACKET MAP: CLASS SCHEDULE EVIDENCE and SYLLABUS EVIDENCE are deliberately separated. Schedule evidence determines the student's actual enrolled courses, sections, recurring meeting days, times, and locations. Syllabi determine deadlines and course facts. Semester settings provide date boundaries and school-calendar exceptions.",
    "SILENT SEQUENCE: classify each source; inventory enrolled classes from schedule evidence; read syllabi separately; reconcile by source priority; apply the inclusion/exclusion rules; validate every date, time, association, recurrence, and citation; remove unsupported candidates and duplicates; then emit JSON.",
    "SCHEDULE IMAGE PROCEDURE: First determine whether each image is a weekly grid, dated calendar/week view, course list, registration summary, or another layout. For a grid, locate weekday/date column headers and the vertical time axis before reading any block. Map each class block to the intersecting day column and labeled start/end rows. Respect AM/PM or 24-hour labels. Ignore device clocks, browser chrome, and status bars. Never infer a time from block height or position when the relevant axis labels are cropped, hidden, or unclear.",
    "TIMELINE AND RECURRENCE: A screenshot may show one dated week rather than a reusable weekly pattern. Use recurring meetings only when the course block, meeting string, or surrounding schedule context supports recurrence. If a block is date-specific, preserve that date and do not invent weekly recurrence. Treat overlapping columns or side-by-side blocks independently. If orientation, day, start time, end time, timezone, section, or recurrence is ambiguous, create an unresolved note and mark any useful meeting needsReview true instead of guessing.",
    "INCLUDE only enrolled recurring class meetings; explicitly dated homework, assignments, quizzes, lab deliverables, projects, presentations, exams, finals, and student-action milestones; plus instructors, office hours, grading categories, essential policies, and useful links as reference information.",
    "EXCLUDE alternative sections; unrelated personal calendar blocks; lecture topics and readings without a deliverable; sample/example/tentative/TBD/TBA dates; generic weekly work without an explicit resolvable anchor; office hours or policies as events; university holidays, registration/add-drop dates, and first/last class days supplied by the preset; repeated boilerplate and duplicates.",
    "TYPE DEFINITIONS: homework=routine work explicitly called homework or a problem set; assignment=graded deliverable not explicitly homework; quiz=short assessment; lab=lab deliverable/report/practical assessment; project=substantial multi-step product; presentation=graded presentation; exam/final=scheduled assessment; milestone=course-specific student-action checkpoint.",
    "DATE/TIME RULES: Never copy a class meeting time onto coursework. A due time such as 11:59 PM becomes startTime 23:59; omit endTime unless a real duration is stated. With no due time set allDay true and omit both times. Never invent a year, duration, final date, location, weight, recurrence, or association. Resolve relative dates only from an explicit dated anchor in the same source.",
    "EVIDENCE AND CONFLICTS: Schedule evidence outranks syllabi for enrollment and routine meetings; syllabi outrank it for coursework. Preserve competing facts in conflictNotes. Every course meeting and event needs sourceReferences with exact filename, page when available, and the shortest exact supporting snippet. Without usable evidence, do not mark a record confirmed.",
    "COMPACTNESS: Omit empty optional fields, long descriptions, repeated policies, and repeated source text. Allowed event types are exactly homework, assignment, quiz, lab, project, presentation, exam, final, milestone. Dates are YYYY-MM-DD; times are HH:MM 24-hour; confidence is high, medium, or low. Before output, silently verify JSON closure, course IDs, dates, times, recurrence, duplicates, and citations.",
  ].join("\n\n");
}

export function buildRepairPrompt(): string {
  return [
    "Your previous JSON was incomplete or invalid. Regenerate it from the attached packet now.",
    "Return one complete compact JSON object from the beginning; do not continue a fragment.",
    "Return only JSON with courses, events, and unresolved. No Markdown or explanation.",
    "Keep schedule-grid orientation rules, source priority, exclusions, and evidence requirements unchanged.",
    "Omit empty optional fields and long descriptions to stay within the response limit.",
    "Do not change, guess, or silently correct factual values. Put ambiguous schedule coordinates, dates, times, and recurrence in unresolved.",
    "Silently validate that every opening bracket and quote closes before responding.",
  ].join(" ");
}