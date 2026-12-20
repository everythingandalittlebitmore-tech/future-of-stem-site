import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const PUBLIC_ROOT = path.join(process.cwd(), "public", "tools");

const downloads: Record<string, { file: string; name: string; type: string }> = {
  "semester-setup-pack": { file: "semester-setup/Semester_Setup_Templates.zip", name: "Semester_Setup_Templates.zip", type: "application/zip" },
  "combined-syllabus-pack": { file: "semester-setup/Combined_Syllabus_Pack.zip", name: "Combined_Syllabus_Pack.zip", type: "application/zip" },
  "grade-calculator-pack": { file: "semester-setup/Grade_Calculator_Pack.zip", name: "Grade_Calculator_Pack.zip", type: "application/zip" },
  "combined-syllabus-template": { file: "semester-setup/Blank_Combined_Syllabus_Template.xlsx", name: "Blank_Combined_Syllabus_Template.xlsx", type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  "grade-calculator-template": { file: "semester-setup/Grade_Calculator_Integrated_Final.xlsx", name: "Grade_Calculator_Integrated_Final.xlsx", type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  "semester-setup-instructions": { file: "semester-setup/Semester_Setup_Instructions.txt", name: "Semester_Setup_Instructions.txt", type: "text/plain; charset=utf-8" },
  "semester-calendar-example": { file: "semester-setup/Semester_Calendar_Example.ics", name: "Semester_Calendar_Example.ics", type: "text/calendar; charset=utf-8" },
  "student-semester-toolkit": { file: "templates/student-semester-toolkit.xlsx", name: "student-semester-toolkit.xlsx", type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  "registration-planner": { file: "templates/registration-planner.xlsx", name: "registration-planner.xlsx", type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  "starter-packet": { file: "templates/future-of-stem-starter-packet.zip", name: "future-of-stem-starter-packet.zip", type: "application/zip" },
  "class-calendar-csv": { file: "templates/class-calendar-import.csv", name: "class-calendar-import.csv", type: "text/csv; charset=utf-8" },
  "exam-calendar-csv": { file: "templates/exam-calendar-import.csv", name: "exam-calendar-import.csv", type: "text/csv; charset=utf-8" },
  "study-reminders-csv": { file: "templates/study-reminders-import.csv", name: "study-reminders-import.csv", type: "text/csv; charset=utf-8" },
  "filled-student-semester-toolkit": { file: "examples/filled-student-semester-toolkit.xlsx", name: "filled-student-semester-toolkit.xlsx", type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  "filled-registration-planner": { file: "examples/filled-registration-planner.xlsx", name: "filled-registration-planner.xlsx", type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  "filled-class-calendar-csv": { file: "examples/filled-class-calendar-import.csv", name: "filled-class-calendar-import.csv", type: "text/csv; charset=utf-8" },
  "filled-exam-calendar-csv": { file: "examples/filled-exam-calendar-import.csv", name: "filled-exam-calendar-import.csv", type: "text/csv; charset=utf-8" },
  "filled-study-reminders-csv": { file: "examples/filled-study-reminders-import.csv", name: "filled-study-reminders-import.csv", type: "text/csv; charset=utf-8" },
};

export async function GET(_request: Request, context: { params: Promise<{ asset: string }> }) {
  const { asset } = await context.params;
  const item = Object.hasOwn(downloads, asset) ? downloads[asset] : undefined;

  if (!item) {
    return NextResponse.json({ error: "Download not found." }, { status: 404 });
  }

  const bytes = await readFile(path.join(PUBLIC_ROOT, item.file));

  return new NextResponse(bytes, {
    headers: {
      "Content-Type": item.type,
      "Content-Length": String(bytes.byteLength),
      "Content-Disposition": `attachment; filename="${item.name}"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}
