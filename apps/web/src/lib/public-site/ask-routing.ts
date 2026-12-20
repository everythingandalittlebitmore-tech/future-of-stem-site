export const askRouteOptions = [
  { code: "GENERAL", label: "General", description: "Not sure who should answer yet." },
  { code: "MATH", label: "Math", description: "Calculus, statistics, placement, or math study strategy." },
  { code: "PHYS", label: "Physics", description: "Physics classes, labs, mechanics, or electricity and magnetism." },
  { code: "CHEM", label: "Chemistry", description: "Chemistry classes, labs, exam prep, or organic chemistry." },
  { code: "BIO", label: "Biology", description: "Biology classes, labs, pre-health sequencing, or memorization." },
  { code: "CS", label: "Computer Science", description: "Coding classes, projects, debugging, or CS major questions." },
  { code: "ENG", label: "Engineering", description: "First-year engineering, major fit, design, or broad engineering questions." },
  { code: "MECH", label: "Mechanical Engineering", description: "Mechanical engineering classes, workload, design, or projects." },
  { code: "BIOENG", label: "Bioengineering", description: "Bioengineering, pre-med fit, labs, and career paths." },
  { code: "ECE", label: "Electrical / Computer Engineering", description: "Circuits, ECE, computer engineering, embedded systems, or hardware questions." },
  { code: "PREHEALTH", label: "Pre-health", description: "Pre-med, pre-PA, course sequencing, or health-path questions." },
  { code: "RESEARCH", label: "Research", description: "Labs, undergraduate research, or emailing professors." },
] as const;

export const askQuestionTypeOptions = [
  { code: "GENERAL", label: "General question", description: "A question that does not fit one category yet." },
  { code: "COURSE", label: "Class help", description: "Questions about a course, syllabus, grading, or class expectations." },
  { code: "PROFESSOR", label: "Professor or class tips", description: "What to expect and how to prepare for a professor or section." },
  { code: "EXAM", label: "Exam or homework strategy", description: "Studying, practice problems, exams, quizzes, or homework." },
  { code: "REGISTRATION", label: "Registration", description: "Scheduling, prerequisites, sequencing, or registration confusion." },
  { code: "MAJOR_FIT", label: "Choosing this major", description: "Fit, comparisons, and whether the major makes sense." },
  { code: "CAREER", label: "Career paths", description: "Jobs, salary, outcomes, and what life after the major looks like." },
  { code: "FIRST_YEAR", label: "First-year advice", description: "How to prepare and what freshman year usually feels like." },
  { code: "WORKLOAD", label: "Workload", description: "Time, stress points, hard classes, labs, or project load." },
  { code: "RESEARCH", label: "Research", description: "Finding labs, projects, professors, or research opportunities." },
  { code: "INTERNSHIP", label: "Internships", description: "Co-ops, internships, resumes, and experience-building." },
  { code: "STUDY_PLAN", label: "Study plan", description: "How to study, what tools to use, and how to catch up." },
] as const;
export const askUrgencyOptions = [
  { code: "NORMAL", label: "Normal", description: "No rush." },
  { code: "SOON", label: "Soon", description: "Helpful this week." },
  { code: "URGENT", label: "Urgent", description: "Time-sensitive." },
] as const;
export type AskRouteCode = (typeof askRouteOptions)[number]["code"];
export type AskQuestionCode = (typeof askQuestionTypeOptions)[number]["code"];
export type AskUrgencyCode = (typeof askUrgencyOptions)[number]["code"];

export type ClemsonAskEmailInput = {
  campusCode?: string;
  answerAreaId?: string;
  answerAreaLabel?: string;
  canonicalAnswerAreaLabel?: string;
  requestId?: string;
  routeCode?: string;
  questionCode?: string;
  question?: string;
  replyEmail?: string;
  name?: string;
  course?: string;
  deadline?: string;
  context?: string;
  urgencyCode?: string;
  subjectNote?: string;
  majorId?: string;
  sourcePath?: string;
};

export function createAskRequestId() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "";
  for (let index = 0; index < 4; index += 1) {
    id += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `ASK-${id}`;
}

export function normalizeAskRouteCode(value?: string | null): AskRouteCode {
  const normalized = normalizeCode(value);
  return askRouteOptions.some((option) => option.code === normalized) ? (normalized as AskRouteCode) : "GENERAL";
}

export function normalizeAskQuestionCode(value?: string | null): AskQuestionCode {
  const normalized = normalizeCode(value);
  return askQuestionTypeOptions.some((option) => option.code === normalized) ? (normalized as AskQuestionCode) : "GENERAL";
}

export function getAskRouteOption(value?: string | null) {
  const code = normalizeAskRouteCode(value);
  return askRouteOptions.find((option) => option.code === code) ?? askRouteOptions[0];
}

export function getAskQuestionTypeOption(value?: string | null) {
  const code = normalizeAskQuestionCode(value);
  return askQuestionTypeOptions.find((option) => option.code === code) ?? askQuestionTypeOptions[0];
}

export function normalizeAskUrgencyCode(value?: string | null): AskUrgencyCode {
  const normalized = normalizeCode(value);
  return askUrgencyOptions.some((option) => option.code === normalized) ? (normalized as AskUrgencyCode) : "NORMAL";
}

export function getAskUrgencyOption(value?: string | null) {
  const code = normalizeAskUrgencyCode(value);
  return askUrgencyOptions.find((option) => option.code === code) ?? askUrgencyOptions[0];
}

export function buildClemsonAskSubject(input: ClemsonAskEmailInput) {
  const laneLabel = buildAskSubjectLane(input.canonicalAnswerAreaLabel);
  const requestId = normalizeRequestId(input.requestId);
  const title = buildQuestionTitle(input.question);
  return `[${laneLabel}] ${title} · ${requestId}`;
}

export function buildClemsonAskText(input: ClemsonAskEmailInput) {
  if (input.answerAreaId) {
    const requestId = normalizeRequestId(input.requestId);
    const answerAreaLabel = input.answerAreaLabel?.trim() || input.answerAreaId;
    const subjectLane = buildAskSubjectLane(input.canonicalAnswerAreaLabel);

    return [
      "Future of STEM Clemson Ask request",
      "",
      `Request ID: ${requestId}`,
      "Campus: Clemson",
      `Who should answer: ${answerAreaLabel}`,
      `Answer area ID: ${input.answerAreaId}`,
      `Gmail subject lane: ${subjectLane}`,
      `Student reply email: ${input.replyEmail || "[missing]"}`,
      `Name: ${input.name || "[not provided]"}`,
      `Class / context: ${input.context || "[not provided]"}`,
      `Source page: ${input.sourcePath || "[unknown]"}`,
      "",
      "Question:",
      input.question || "[blank question]",
      "",
      "Inbox organization:",
      `Search subject:"[${subjectLane}]" to find this answer area, or subject:"· ASK-" for all Ask questions.`,
    ].join("\n");
  }

  const route = getAskRouteOption(input.routeCode);
  const questionType = getAskQuestionTypeOption(input.questionCode);
  const urgency = getAskUrgencyOption(input.urgencyCode);
  const requestId = normalizeRequestId(input.requestId);
  const subjectNote = buildSubjectNote(input.subjectNote);
  const routeSearch = 'subject:"[GENERAL]"';

  return [
    "Future of STEM Clemson Ask request",
    "",
    "Operations routing",
    `Request ID: ${requestId}`,
    "School: Clemson",
    `Route: ${route.code} - ${route.label}`,
    `Question type: ${questionType.code} - ${questionType.label}`,
    `Urgency: ${urgency.code} - ${urgency.label}`,
    `Subject note: ${subjectNote || "[blank]"}`,
    `Student reply email: ${input.replyEmail || "[missing]"}`,
    `Name: ${input.name || "[blank]"}`,
    `Source page: ${input.sourcePath || "[unknown]"}`,
    "",
    "Question:",
    input.question || "[blank question]",
    "",
    "Inbox instruction:",
    `Members responsible for this lane can find it by searching ${routeSearch}, or subject:"· ASK-" for all Ask questions.`,
  ].join("\n");
}

export function buildSubjectNote(subjectNote?: string) {
  return (subjectNote ?? "").replace(/\s+/g, " ").trim().slice(0, 45);
}

export function buildQuestionTitle(question?: string) {
  const firstLine = (question ?? "")
    .split(/\r?\n/)
    .find((line) => line.trim().length > 0)
    ?.trim();
  const normalized = (firstLine || "Student question").replace(/\s+/g, " ");
  return normalized.length > 56 ? `${normalized.slice(0, 55).trimEnd()}…` : normalized;
}

function buildAskSubjectLane(value?: string) {
  const normalized = (value ?? "")
    .replaceAll(/[\r\n[\]]+/g, " ")
    .replaceAll(/\s+/g, " ")
    .trim();
  return normalized || "GENERAL";
}

export function routeCodeForMajor(majorId?: string | null) {
  const normalized = (majorId ?? "").toLowerCase();
  if (normalized.includes("bioengineering")) return "BIOENG";
  if (normalized.includes("computer-science") || normalized.includes("computer science")) return "CS";
  if (normalized.includes("computer-engineering") || normalized.includes("electrical") || normalized.includes("computer engineering")) return "ECE";
  if (normalized.includes("mechanical")) return "MECH";
  if (normalized.includes("chemistry") || normalized.includes("chemical")) return "CHEM";
  if (normalized.includes("biology") || normalized.includes("biological") || normalized.includes("genetics") || normalized.includes("microbiology")) return "BIO";
  if (normalized.includes("math") || normalized.includes("statistics")) return "MATH";
  if (normalized.includes("physics")) return "PHYS";
  if (normalized.includes("research")) return "RESEARCH";
  if (normalized.includes("pre-health") || normalized.includes("prehealth") || normalized.includes("pre-med")) return "PREHEALTH";
  if (
    normalized.includes("engineering") ||
    normalized.includes("civil") ||
    normalized.includes("environmental") ||
    normalized.includes("industrial") ||
    normalized.includes("materials")
  ) {
    return "ENG";
  }
  return "GENERAL";
}

export function normalizeAnswerAreaId(value?: string | null) {
  const normalized = (value ?? "")
    .trim()
    .toUpperCase()
    .replaceAll(/[^A-Z0-9]+/g, "-")
    .replaceAll(/-+/g, "-")
    .replaceAll(/^-|-$/g, "");
  return normalized || "GENERAL";
}

function normalizeCode(value?: string | null) {
  return (value ?? "")
    .trim()
    .toUpperCase()
    .replaceAll(/[^A-Z0-9_]/g, "_")
    .replaceAll(/_+/g, "_")
    .replaceAll(/^_|_$/g, "");
}

function normalizeRequestId(value?: string) {
  const normalized = normalizeAnswerAreaId(value);
  const rawSuffix = normalized.startsWith("ASK-") ? normalized.slice(4) : normalized;
  const suffix = rawSuffix.replaceAll(/[^A-Z0-9]/g, "").slice(0, 8);
  return `ASK-${suffix || "1"}`;
}
