import { buildProviderPrompt, PROMPT_VERSION } from "./prompt-contract";
import type { ProcessedFile, SemesterSettings } from "./types";

export function buildExtractionPacket(semester: SemesterSettings, files: ProcessedFile[]): string {
  const visualFiles = files.filter((file) => file.status === "visual-required").map((file) => file.fileName);
  const textSections = files.filter((file) => file.extractedText.trim()).map((file) => `===== SOURCE: ${file.fileName} =====\n${file.extractedText}`);
  return [
    `FUTURE OF STEM - SEMESTER COMMAND CENTER / ${PROMPT_VERSION}`,
    "",
    buildProviderPrompt("gemini", 1, 1, semester),
    "",
    "REQUIRED JSON SHAPE",
    JSON.stringify({
      courses: [{ id: "course-id", code: "COURSE 1010", title: "Course title", section: "001", instructors: [{ name: "", email: "", officeHours: "" }], meetings: [{ days: ["Mon", "Wed"], startTime: "10:00", endTime: "10:50", location: "", startsOn: semester.startDate, endsOn: semester.classesEndDate || semester.endDate, needsReview: false, sourceReferences: [{ fileName: "", page: 1, snippet: "" }] }], importantLinks: [{ label: "", url: "" }], gradingCategories: [{ label: "Exams", weight: 40 }], policies: [""], sourceReferences: [{ fileName: "", page: 1, snippet: "" }] }],
      events: [{ courseId: "course-id", title: "", type: "assignment", startDate: "YYYY-MM-DD", startTime: "HH:MM", allDay: false, confidence: "high", importance: "unknown", needsReview: false, sourceReferences: [{ fileName: "", page: 1, snippet: "" }] }],
      unresolved: ["Short source-backed fact the student must confirm"],
    }, null, 2),
    "",
    "FILES REQUIRING VISUAL ANALYSIS",
    visualFiles.length ? visualFiles.map((name, index) => `${index + 1}. ${name}`).join("\n") : "None.",
    "",
    "EXTRACTED TEXT",
    textSections.length ? textSections.join("\n\n") : "No selectable text was extracted. Analyze the attached source pages visually.",
  ].join("\n");
}

export function extractedTextFallback(files: ProcessedFile[]): string {
  return files.filter((file) => file.extractedText.trim()).map((file) => `===== ${file.fileName} =====\n${file.extractedText}`).join("\n\n");
}
