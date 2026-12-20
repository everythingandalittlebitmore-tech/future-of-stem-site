import { GRADE_PLANNER_LIMITS, createGradeCourseV2, gradeCourseV2Schema, type GradeAssignmentV2, type GradeCourseV2 } from "./schema";

export type GradePasteDelimiter = "csv" | "tsv" | "whitespace";
export type GradeParseIssue = {
  code: "oversized" | "too-many-rows" | "malformed-csv" | "missing-name" | "invalid-points" | "unknown-status" | "unsupported-status" | "inferred-layout" | "inferred-status" | "duplicate-row" | "mixed-course" | "course-mismatch" | "needs-review" | "empty";
  severity: "warning" | "error";
  message: string;
  sourceRow: number | null;
};
export type ParsedGradeRow = {
  sourceRow: number;
  originalRow: string;
  cells: string[];
  assignment: GradeAssignmentV2;
  issues: GradeParseIssue[];
};
export type GradeRowsParseResult = {
  status: "ready" | "review" | "blocked";
  delimiter: GradePasteDelimiter;
  headerDetected: boolean;
  rows: ParsedGradeRow[];
  issues: GradeParseIssue[];
  courseHints: string[];
  suggestedCourseName: string;
  canImport: boolean;
};
export type ParseGradeRowsOptions = { expectedCourseName?: string };

type Field = "name" | "earned" | "possible" | "score" | "status" | "course" | "scenario" | "ignore";
type RecordRow = { sourceRow: number; originalRow: string; cells: string[] };

const headerAliases: Record<string, Field> = {
  assignment: "name", assignmentname: "name", item: "name", itemname: "name", activity: "name", title: "name", name: "name",
  earned: "earned", pointsearned: "earned", earnedpoints: "earned", pointsreceived: "earned",
  possible: "possible", pointspossible: "possible", possiblepoints: "possible", outof: "possible", max: "possible", maximumpoints: "possible",
  score: "score", grade: "score", result: "score",
  status: "status", state: "status",
  course: "course", coursename: "course", class: "course", classname: "course", section: "course",
  scenario: "scenario", scenariopoints: "scenario", projectedpoints: "scenario", whatifpoints: "scenario",
};

export function parseGradeRows(raw: string, options: ParseGradeRowsOptions = {}): GradeRowsParseResult {
  const bytes = new TextEncoder().encode(raw).byteLength;
  const delimiter = detectDelimiter(raw);
  if (bytes > GRADE_PLANNER_LIMITS.pasteBytes) return blockedResult(delimiter, "oversized", "Pasted grade data exceeds the 256 KB safety limit.");
  if (!raw.trim()) return blockedResult(delimiter, "empty", "Paste at least one assignment row.");
  let records: RecordRow[];
  try { records = delimiter === "whitespace" ? whitespaceRecords(raw) : delimitedRecords(raw, delimiter === "csv" ? "," : "\t"); }
  catch { return blockedResult(delimiter, "malformed-csv", "Quoted pasted data is incomplete or malformed."); }
  records = records.filter((record) => record.cells.some((cell) => cell.trim()));
  if (records.length === 0) return blockedResult(delimiter, "empty", "Paste at least one assignment row.");
  if (records.length > GRADE_PLANNER_LIMITS.assignments + 1) return blockedResult(delimiter, "too-many-rows", `Pasted data exceeds ${GRADE_PLANNER_LIMITS.assignments} assignment rows.`);
  if (records.some((record) => record.originalRow.length > GRADE_PLANNER_LIMITS.originalRow)) return blockedResult(delimiter, "oversized", "A pasted row exceeds the 2,000-character safety limit.");

  const header = detectHeader(records[0].cells);
  const dataRecords = header.detected ? records.slice(1) : records;
  const rows = dataRecords.slice(0, GRADE_PLANNER_LIMITS.assignments).map((record, index) =>
    parseRecord(record, index, header.detected ? header.fields : null, delimiter));
  const issues = rows.flatMap((row) => row.issues);
  flagDuplicates(rows, issues);
  const courseHints = unique(rows.map((row) => row.assignment.courseHint).filter((value): value is string => Boolean(value)));
  if (courseHints.length > 1) {
    const issue = makeIssue("mixed-course", "error", "Rows appear to name more than one course. Import exactly one course at a time.", null);
    issues.push(issue);
    rows.forEach((row) => { if (row.assignment.courseHint) markUnresolved(row, issue); });
  }
  const expected = options.expectedCourseName?.trim() ?? "";
  if (expected && courseHints.some((hint) => normalize(hint) !== normalize(expected))) {
    const issue = makeIssue("course-mismatch", "error", "An imported course label does not match the open course.", null);
    issues.push(issue);
    rows.filter((row) => row.assignment.courseHint && normalize(row.assignment.courseHint) !== normalize(expected)).forEach((row) => markUnresolved(row, issue));
  }
  if (rows.length === 0) issues.push(makeIssue("empty", "error", "No assignment rows were found after the header.", null));
  const blocking = issues.some((issue) => issue.severity === "error" && ["oversized", "too-many-rows", "malformed-csv", "mixed-course", "course-mismatch", "duplicate-row", "empty"].includes(issue.code));
  return {
    status: rows.length === 0 || blocking ? "blocked" : issues.length > 0 ? "review" : "ready",
    delimiter,
    headerDetected: header.detected,
    rows,
    issues,
    courseHints,
    suggestedCourseName: expected || (courseHints.length === 1 ? courseHints[0] : ""),
    canImport: rows.length > 0 && !blocking,
  };
}

export function courseFromParsedRows(result: GradeRowsParseResult, now: Date = new Date()): GradeCourseV2 {
  const course = createGradeCourseV2(now);
  return gradeCourseV2Schema.parse({
    ...course,
    name: result.suggestedCourseName,
    assignments: result.rows.map((row) => row.assignment),
  });
}

export function confirmParsedAssignment(assignment: GradeAssignmentV2): GradeAssignmentV2 {
  if (assignment.status === "unresolved") throw new Error("Resolve the assignment status and points before confirming it.");
  return { ...assignment, reviewState: assignment.status === "excused" || assignment.status === "excluded" ? "excluded" : "confirmed" };
}

function parseRecord(record: RecordRow, index: number, fields: Field[] | null, delimiter: GradePasteDelimiter): ParsedGradeRow {
  const rowIssues: GradeParseIssue[] = [];
  let values: Partial<Record<Field, string>>;
  if (fields) {
    values = {};
    fields.forEach((field, fieldIndex) => { if (field !== "ignore") values[field] = record.cells[fieldIndex]?.trim() ?? ""; });
  } else {
    values = positionalValues(record.cells, delimiter, record.sourceRow, rowIssues);
  }
  let name = (values.name ?? "").trim();
  if (!name) {
    name = `Unresolved row ${record.sourceRow}`;
    rowIssues.push(makeIssue("missing-name", "error", "Assignment name is missing.", record.sourceRow));
  }
  const earned = parseOptionalNumber(values.earned);
  const possible = parseOptionalNumber(values.possible);
  const scenario = parseOptionalNumber(values.scenario);
  let pointsEarned = earned.value;
  let pointsPossible = possible.value;
  if (values.score?.trim()) {
    const score = parseScore(values.score);
    if (score) { pointsEarned = score.earned; pointsPossible = score.possible; }
    else rowIssues.push(makeIssue("invalid-points", "error", `Could not read score “${values.score.trim()}” as earned/possible points.`, record.sourceRow));
  }
  if (earned.invalid || possible.invalid || scenario.invalid) rowIssues.push(makeIssue("invalid-points", "error", "Points must be plain non-negative numbers, not percentages, letters, or formulas.", record.sourceRow));
  const statusResult = parseStatus(values.status, pointsEarned, pointsPossible);
  if (statusResult.issue) rowIssues.push(makeIssue(statusResult.issue.code, statusResult.issue.severity, statusResult.issue.message, record.sourceRow));
  let status: GradeAssignmentV2["status"] = statusResult.status;
  if (status === "graded" && (pointsEarned === null || pointsPossible === null || pointsPossible <= 0)) {
    status = "unresolved";
    rowIssues.push(makeIssue("invalid-points", "error", "A graded row needs both earned and possible points.", record.sourceRow));
  }
  if ((status === "remaining" || status === "missing") && (pointsPossible === null || pointsPossible <= 0)) {
    status = "unresolved";
    rowIssues.push(makeIssue("invalid-points", "error", `${capitalize(statusResult.status)} work needs possible points.`, record.sourceRow));
  }
  if (pointsEarned !== null && pointsPossible !== null && pointsEarned > pointsPossible) {
    status = "unresolved";
    rowIssues.push(makeIssue("invalid-points", "error", "Earned points exceed possible points; ordinary-points rows cannot be confirmed.", record.sourceRow));
  }
  if (scenario.value !== null && pointsPossible !== null && scenario.value > pointsPossible) {
    status = "unresolved";
    rowIssues.push(makeIssue("invalid-points", "error", "Scenario points exceed possible points.", record.sourceRow));
  }
  rowIssues.push(makeIssue("needs-review", "warning", "Confirm this imported row before calculating.", record.sourceRow));
  const excluded = status === "excused" || status === "excluded";
  const assignment: GradeAssignmentV2 = {
    id: stableRowId(`${record.sourceRow}:${index}:${name}:${record.originalRow}`),
    name: name.slice(0, GRADE_PLANNER_LIMITS.assignmentName),
    status,
    reviewState: excluded ? "excluded" : "check",
    pointsEarned: status === "remaining" ? null : status === "missing" ? 0 : pointsEarned,
    pointsPossible,
    scenarioPoints: status === "remaining" ? scenario.value : null,
    sourceRow: record.sourceRow,
    originalRow: record.originalRow,
    note: rowIssues.filter((issue) => issue.code !== "needs-review").map((issue) => issue.message).join(" ").slice(0, GRADE_PLANNER_LIMITS.note) || null,
    courseHint: (values.course ?? "").trim().slice(0, GRADE_PLANNER_LIMITS.courseName) || null,
  };
  return { sourceRow: record.sourceRow, originalRow: record.originalRow, cells: record.cells, assignment, issues: rowIssues };
}

function positionalValues(cells: string[], delimiter: GradePasteDelimiter, sourceRow: number, issues: GradeParseIssue[]): Partial<Record<Field, string>> {
  if (delimiter === "whitespace") {
    const raw = cells.join(" ").trim();
    const slash = /^(.*?)\s+(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)(?:\s+(.+))?$/.exec(raw);
    if (slash) {
      issues.push(makeIssue("inferred-layout", "warning", "Interpreted the final score as earned/possible points; verify the row.", sourceRow));
      return { name: slash[1], earned: slash[2], possible: slash[3], status: slash[4] ?? "" };
    }
    const pair = /^(.*?)\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)(?:\s+(.+))?$/.exec(raw);
    if (pair) {
      issues.push(makeIssue("inferred-layout", "warning", "Interpreted the final two numbers as earned and possible points; verify the row.", sourceRow));
      return { name: pair[1], earned: pair[2], possible: pair[3], status: pair[4] ?? "" };
    }
    issues.push(makeIssue("inferred-layout", "error", "Whitespace row layout is ambiguous. Use a header or earned/possible notation.", sourceRow));
    return { name: raw };
  }
  issues.push(makeIssue("inferred-layout", "warning", "No header was found; interpreted columns as assignment, earned, possible, and optional status.", sourceRow));
  return { name: cells[0] ?? "", earned: cells[1] ?? "", possible: cells[2] ?? "", status: cells[3] ?? "", course: cells[4] ?? "", scenario: cells[5] ?? "" };
}

function parseStatus(raw: string | undefined, earned: number | null, possible: number | null): { status: GradeAssignmentV2["status"]; issue?: { code: "unknown-status" | "unsupported-status" | "inferred-status"; severity: "warning" | "error"; message: string } } {
  const value = normalize(raw ?? "").replace(/[\s_-]+/g, " ");
  if (!value) {
    if (earned !== null && possible !== null) return { status: "graded", issue: { code: "inferred-status", severity: "warning", message: "Status was inferred as graded from the point values." } };
    if (earned === null && possible !== null) return { status: "remaining", issue: { code: "inferred-status", severity: "warning", message: "Status was inferred as remaining from the possible points." } };
    return { status: "unresolved", issue: { code: "unknown-status", severity: "error", message: "Status could not be determined." } };
  }
  if (["graded", "complete", "completed", "scored"].includes(value)) return { status: "graded" };
  if (["remaining", "ungraded", "upcoming", "not graded", "pending"].includes(value)) return { status: "remaining" };
  if (["missing", "missed", "zero"].includes(value)) return { status: "missing" };
  if (["excused"].includes(value)) return { status: "excused" };
  if (["excluded", "exclude"].includes(value)) return { status: "excluded" };
  if (["dropped", "drop", "replaced", "replacement", "extra credit", "weighted", "curved"].includes(value)) return { status: "unresolved", issue: { code: "unsupported-status", severity: "error", message: `Status “${raw?.trim()}” needs manual resolution; it was not silently excluded.` } };
  return { status: "unresolved", issue: { code: "unknown-status", severity: "error", message: `Unknown status “${raw?.trim()}”.` } };
}

function parseOptionalNumber(raw: string | undefined): { value: number | null; invalid: boolean } {
  const value = raw?.trim() ?? "";
  if (!value || value === "—" || value === "-") return { value: null, invalid: false };
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(value)) return { value: null, invalid: true };
  const number = Number(value);
  return { value: Number.isFinite(number) && number <= GRADE_PLANNER_LIMITS.points ? number : null, invalid: !Number.isFinite(number) || number > GRADE_PLANNER_LIMITS.points };
}

function parseScore(raw: string): { earned: number; possible: number } | null {
  const match = /^\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*$/.exec(raw);
  if (!match) return null;
  const earned = Number(match[1]); const possible = Number(match[2]);
  return Number.isFinite(earned) && Number.isFinite(possible) && possible > 0 && earned <= possible && possible <= GRADE_PLANNER_LIMITS.points ? { earned, possible } : null;
}

function detectHeader(cells: string[]): { detected: boolean; fields: Field[] } {
  const fields = cells.map((cell) => headerAliases[headerKey(cell)] ?? "ignore");
  const meaningful = fields.filter((field) => field !== "ignore");
  return { detected: meaningful.length >= 2 && (meaningful.includes("name") || meaningful.includes("score")), fields };
}

function detectDelimiter(raw: string): GradePasteDelimiter {
  const first = raw.split(/\r?\n/, 1)[0] ?? "";
  if (first.includes("\t")) return "tsv";
  if (first.includes(",")) return "csv";
  return "whitespace";
}

function delimitedRecords(raw: string, delimiter: string): RecordRow[] {
  const records: RecordRow[] = [];
  let cells: string[] = []; let cell = ""; let original = ""; let quoted = false; let line = 1; let recordStart = 1;
  for (let index = 0; index < raw.length; index += 1) {
    const char = raw[index]; original += char;
    if (char === '"') {
      if (quoted && raw[index + 1] === '"') { cell += '"'; original += raw[index + 1]; index += 1; }
      else quoted = !quoted;
    } else if (char === delimiter && !quoted) { cells.push(cell); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && raw[index + 1] === "\n") { original += "\n"; index += 1; }
      cells.push(cell); records.push({ sourceRow: recordStart, originalRow: original.replace(/\r?\n$/, ""), cells });
      cells = []; cell = ""; original = ""; line += 1; recordStart = line;
    } else { cell += char; if (char === "\n") line += 1; }
  }
  if (quoted) throw new Error("Unclosed quote");
  if (cell || cells.length || original) { cells.push(cell); records.push({ sourceRow: recordStart, originalRow: original, cells }); }
  return records;
}

function whitespaceRecords(raw: string): RecordRow[] {
  return raw.split(/\r?\n/).map((line, index) => ({ sourceRow: index + 1, originalRow: line, cells: line.trim().split(/\s+/) }));
}

function flagDuplicates(rows: ParsedGradeRow[], issues: GradeParseIssue[]): void {
  const groups = new Map<string, ParsedGradeRow[]>();
  rows.forEach((row) => {
    const key = `${normalize(row.assignment.courseHint)}|${normalize(row.assignment.name)}`;
    const group = groups.get(key) ?? []; group.push(row); groups.set(key, group);
  });
  groups.forEach((group) => {
    if (group.length < 2) return;
    group.forEach((row) => {
      const issue = makeIssue("duplicate-row", "error", `Duplicate assignment name “${row.assignment.name}” requires review.`, row.sourceRow);
      issues.push(issue); markUnresolved(row, issue);
    });
  });
}

function markUnresolved(row: ParsedGradeRow, issue: GradeParseIssue): void {
  if (!row.issues.some((item) => item.code === issue.code && item.message === issue.message)) row.issues.push(issue);
  row.assignment = { ...row.assignment, status: "unresolved", reviewState: "check", scenarioPoints: null, note: [row.assignment.note, issue.message].filter(Boolean).join(" ").slice(0, GRADE_PLANNER_LIMITS.note) };
}

function blockedResult(delimiter: GradePasteDelimiter, code: GradeParseIssue["code"], message: string): GradeRowsParseResult {
  const issue = makeIssue(code, "error", message, null);
  return { status: "blocked", delimiter, headerDetected: false, rows: [], issues: [issue], courseHints: [], suggestedCourseName: "", canImport: false };
}
function makeIssue(code: GradeParseIssue["code"], severity: GradeParseIssue["severity"], message: string, sourceRow: number | null): GradeParseIssue { return { code, severity, message, sourceRow }; }
function headerKey(value: string): string { return value.trim().toLocaleLowerCase().replace(/[^a-z0-9]+/g, ""); }
function normalize(value: string | null | undefined): string { return (value ?? "").trim().toLocaleLowerCase().replace(/\s+/g, " "); }
function unique(values: string[]): string[] { return [...new Map(values.map((value) => [normalize(value), value.trim()])).values()]; }
function capitalize(value: string): string { return value.charAt(0).toUpperCase() + value.slice(1); }
function stableRowId(input: string): string { let hash = 2166136261; for (let index = 0; index < input.length; index += 1) { hash ^= input.charCodeAt(index); hash = Math.imul(hash, 16777619); } return `assignment-${(hash >>> 0).toString(16)}`; }
