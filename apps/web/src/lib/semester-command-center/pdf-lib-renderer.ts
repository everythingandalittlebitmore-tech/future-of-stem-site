import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { includedEvents } from "./calendar-records";
import {
  sourceReferenceSummary,
  verificationItems,
} from "./packet-view-model";
import type {
  Course,
  SemesterCommandCenterBackupV1,
  SemesterEvent,
} from "./types";

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 42;
const CONTENT_BOTTOM = 48;
const INK = rgb(0.086, 0.129, 0.122);
const MUTED = rgb(0.35, 0.41, 0.39);
const PRIMARY = rgb(0, 0.42, 0.39);
const PAPER = rgb(0.969, 0.953, 0.91);
const GOLD = rgb(0.54, 0.35, 0.04);
const RED = rgb(0.7, 0.14, 0.09);
const RULE = rgb(0.78, 0.82, 0.81);
const WARNING = rgb(1, 0.957, 0.945);

interface Fonts {
  regular: PDFFont;
  bold: PDFFont;
  mono: PDFFont;
}

interface Writer {
  document: PDFDocument;
  fonts: Fonts;
  model: SemesterCommandCenterBackupV1;
  page: PDFPage;
  y: number;
  sectionTitle: string;
}

export async function generatePdfLibPacket(
  model: SemesterCommandCenterBackupV1,
): Promise<Blob> {
  const document = await PDFDocument.create();
  const fonts: Fonts = {
    regular: await document.embedFont(StandardFonts.Helvetica),
    bold: await document.embedFont(StandardFonts.HelveticaBold),
    mono: await document.embedFont(StandardFonts.CourierBold),
  };
  document.setTitle(`${model.semester.termName} Semester Reference Packet`);
  document.setAuthor("Future of STEM");
  document.setSubject("Reviewed semester schedule and deadlines");
  document.setCreator("Future of STEM Semester Command Center");

  const writer = createWriter(document, fonts, model);
  const events = includedEvents(model).sort(sortEvents);
  const verification = verificationItems(model);

  drawCover(writer, events, verification.length);
  startSection(writer, "Semester at a glance", "SPEED READ");
  drawAtAGlance(writer, events, verification);

  startSection(writer, "Weekly class schedule");
  paragraph(
    writer,
    "Recurring meetings stop at the end of classes and exclude preset university breaks.",
    { color: MUTED },
  );
  for (const course of model.courses) drawCourseMeetings(writer, course);

  startSection(writer, "Exam and deadline dashboard");
  const exams = events.filter((event) =>
    event.type === "exam" || event.type === "final",
  );
  if (exams.length) {
    for (const event of exams) drawDeadline(writer, event);
  } else {
    paragraph(writer, "No approved exams or finals.", { color: MUTED });
  }
  subheading(writer, "Reminder approach");
  paragraph(
    writer,
    `Ordinary included deadlines use ${model.semester.standardReminderDays}-day reminders. Finals use ${model.semester.finalReminderDays}-day reminders. Homework is excluded unless enabled.`,
    { color: MUTED },
  );

  for (const [month, monthEvents] of groupByMonth(events)) {
    startSection(writer, month, "MONTHLY DEADLINES");
    for (const event of monthEvents) drawDeadline(writer, event);
  }

  startSection(writer, "Course profiles");
  for (const course of model.courses) {
    drawCourseProfile(
      writer,
      course,
      events.filter((event) => event.courseId === course.id),
    );
  }

  if (
    model.calendarPreferences?.mode === "include-homework"
    || model.calendarPreferences?.mode === "custom"
  ) {
    const homework = events.filter((event) => event.type === "homework");
    if (homework.length) {
      startSection(writer, "Homework appendix", "OPTIONAL");
      for (const event of homework) drawDeadline(writer, event);
    }
  }

  startSection(writer, "Verification appendix");
  paragraph(
    writer,
    "Only unresolved or flagged information appears here. Use every listed source filename and page to verify it.",
    { color: MUTED },
  );
  if (verification.length) {
    for (const item of verification) {
      infoRow(writer, "Verify", item.title);
    }
  } else {
    paragraph(writer, "No unresolved information remains.", { color: MUTED });
  }

  subheading(writer, "Calendar delivery");
  paragraph(
    writer,
    "Use Add to Google Calendar only when it is configured, or import the included ICS file once into a separate semester calendar.",
  );
  numberedLine(writer, 1, "Open Google Calendar on a computer.");
  numberedLine(writer, 2, "Open Settings, then Import & export.");
  numberedLine(writer, 3, "Choose the included ICS file and a dedicated semester calendar.");

  addFooters(writer);
  const bytes = await document.save({ useObjectStreams: false });
  return new Blob([bytes.slice().buffer], { type: "application/pdf" });
}

function createWriter(
  document: PDFDocument,
  fonts: Fonts,
  model: SemesterCommandCenterBackupV1,
): Writer {
  const page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  return {
    document,
    fonts,
    model,
    page,
    y: PAGE_HEIGHT - MARGIN,
    sectionTitle: "Semester briefing",
  };
}

function drawCover(
  writer: Writer,
  events: SemesterEvent[],
  verificationCount: number,
) {
  writer.page.drawRectangle({
    x: 0,
    y: 0,
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    color: PAPER,
  });
  writer.y = 610;
  text(writer, "FUTURE OF STEM / SEMESTER COMMAND CENTER", {
    font: writer.fonts.mono,
    size: 8,
    color: PRIMARY,
    characterSpacing: 0.6,
  });
  writer.y -= 18;
  text(writer, writer.model.semester.termName || "Semester Reference Packet", {
    font: writer.fonts.bold,
    size: 28,
    color: INK,
    maxWidth: 510,
    lineHeight: 31,
  });
  text(writer, writer.model.semester.school || "School not specified", {
    size: 13,
    color: MUTED,
  });
  writer.y -= 8;
  writer.page.drawRectangle({
    x: MARGIN,
    y: writer.y,
    width: PAGE_WIDTH - MARGIN * 2,
    height: 5,
    color: PRIMARY,
  });
  writer.y -= 36;

  const metrics = [
    ["Courses", writer.model.courses.length],
    ["Classes each week", writer.model.courses.flatMap((course) => course.meetings).length],
    ["Included deadlines", events.length],
    ["Verify", verificationCount],
  ] as const;
  const gap = 8;
  const width = (PAGE_WIDTH - MARGIN * 2 - gap * 3) / 4;
  metrics.forEach(([label, value], index) => {
    const x = MARGIN + index * (width + gap);
    writer.page.drawRectangle({
      x,
      y: writer.y - 58,
      width,
      height: 58,
      color: rgb(1, 1, 1),
      borderColor: RULE,
      borderWidth: 1,
    });
    writer.page.drawText(String(value), {
      x: x + 10,
      y: writer.y - 28,
      font: writer.fonts.bold,
      size: 20,
      color: PRIMARY,
    });
    writer.page.drawText(safeText(label), {
      x: x + 10,
      y: writer.y - 45,
      font: writer.fonts.regular,
      size: 7,
      color: MUTED,
    });
  });
  writer.y -= 90;
  subheading(writer, "Term boundaries");
  paragraph(
    writer,
    `${writer.model.semester.startDate} to ${writer.model.semester.classesEndDate || writer.model.semester.endDate} classes`,
  );
  paragraph(
    writer,
    `${writer.model.semester.finalsStartDate || writer.model.semester.endDate} to ${writer.model.semester.endDate} finals window`,
  );
  writer.y -= 14;
  paragraph(
    writer,
    "This is a reviewed planning reference, not a replacement for the official syllabus or registrar calendar.",
    { color: MUTED, size: 8 },
  );
}

function drawAtAGlance(
  writer: Writer,
  events: SemesterEvent[],
  verification: ReturnType<typeof verificationItems>,
) {
  subheading(writer, "Three busiest weeks");
  const busyWeeks = busiestWeeks(events).slice(0, 3);
  if (busyWeeks.length) {
    for (const [week, count] of busyWeeks) {
      infoRow(writer, week, `${count} included deadline${count === 1 ? "" : "s"}`);
    }
  } else {
    paragraph(writer, "No included deadlines yet.", { color: MUTED });
  }

  subheading(writer, "Exams, finals, projects, and presentations");
  const majorEvents = events.filter((event) =>
    ["exam", "final", "project", "presentation"].includes(event.type),
  );
  if (majorEvents.length) {
    for (const event of majorEvents) drawDeadline(writer, event);
  } else {
    paragraph(writer, "No major dated events are approved yet.", { color: MUTED });
  }

  subheading(writer, "Immediate verification");
  if (verification.length) {
    for (const item of verification.slice(0, 6)) {
      warningCard(writer, item.title, item.detail);
    }
  } else {
    paragraph(writer, "No active review issues.", { color: MUTED });
  }
}

function drawCourseMeetings(writer: Writer, course: Course) {
  const lines = course.meetings.length
    ? course.meetings.flatMap((meeting) => [
        `${meeting.days.join("/")} ${meeting.startTime || "time?"}-${meeting.endTime || "time?"}${meeting.location ? ` / ${meeting.location}` : ""}`,
        `Sources: ${sourceReferenceSummary(meeting.sourceReferences)}`,
      ])
    : ["Meeting pattern unresolved."];
  card(writer, `${course.code} ${course.title}${course.section ? ` / ${course.section}` : ""}`, lines);
}

function drawCourseProfile(
  writer: Writer,
  course: Course,
  events: SemesterEvent[],
) {
  const lines: string[] = [];
  for (const instructor of course.instructors) {
    lines.push(
      `${instructor.name}${instructor.email ? ` / ${instructor.email}` : ""}${instructor.officeHours ? ` / Office hours: ${instructor.officeHours}` : ""}`,
    );
  }
  if (course.gradingCategories.length) {
    lines.push(
      `Grading: ${course.gradingCategories.map((item) =>
        `${item.label}${item.weight !== undefined ? ` ${item.weight}%` : ""}`,
      ).join("; ")}`,
    );
  }
  if (course.importantLinks.length) {
    lines.push(
      `Links: ${course.importantLinks.map((link) => `${link.label}: ${link.url}`).join("; ")}`,
    );
  }
  lines.push(`${events.length} included deadline${events.length === 1 ? "" : "s"}`);
  lines.push(...course.policies.map((policy) => `Policy: ${policy}`));
  lines.push(`Sources: ${sourceReferenceSummary(course.sourceReferences)}`);
  card(writer, `${course.code} ${course.title}`, lines);
}

function drawDeadline(writer: Writer, event: SemesterEvent) {
  const course = writer.model.courses.find((item) => item.id === event.courseId);
  const label = course?.code || course?.title || "Course";
  const detail = `${label} - ${event.title}`;
  const source = `Sources: ${sourceReferenceSummary(event.sourceReferences)}`;
  ensureSpace(writer, 50);
  writer.page.drawLine({
    start: { x: MARGIN, y: writer.y + 2 },
    end: { x: PAGE_WIDTH - MARGIN, y: writer.y + 2 },
    thickness: 0.5,
    color: RULE,
  });
  textAt(writer, event.startDate, MARGIN, writer.y - 12, writer.fonts.bold, 8, PRIMARY);
  textAt(writer, event.type.toUpperCase(), 116, writer.y - 12, writer.fonts.bold, 6.8, MUTED);
  const titleLines = wrapText(safeText(detail), writer.fonts.regular, 8.5, 370);
  titleLines.slice(0, 2).forEach((line, index) =>
    textAt(writer, line, 180, writer.y - 12 - index * 11, writer.fonts.regular, 8.5, INK),
  );
  const time = event.startTime ? `Due ${event.startTime}` : "All day";
  const sourceLines = wrapText(safeText(`${time} / ${source}`), writer.fonts.regular, 6.8, 370);
  sourceLines.slice(0, 2).forEach((line, index) =>
    textAt(writer, line, 180, writer.y - 34 - index * 9, writer.fonts.regular, 6.8, MUTED),
  );
  writer.y -= Math.max(48, 25 + sourceLines.slice(0, 2).length * 9);
}

function card(writer: Writer, title: string, lines: string[]) {
  const wrapped = lines.flatMap((line) =>
    wrapText(safeText(line), writer.fonts.regular, 7.5, PAGE_WIDTH - MARGIN * 2 - 20),
  );
  const height = 28 + wrapped.length * 10;
  ensureSpace(writer, Math.min(height, 230));
  const startY = writer.y;
  writer.page.drawRectangle({
    x: MARGIN,
    y: Math.max(CONTENT_BOTTOM, startY - height),
    width: PAGE_WIDTH - MARGIN * 2,
    height: Math.min(height, startY - CONTENT_BOTTOM),
    color: rgb(1, 1, 1),
    borderColor: RULE,
    borderWidth: 1,
  });
  textAt(writer, title, MARGIN + 10, startY - 18, writer.fonts.bold, 10, INK);
  let lineY = startY - 32;
  for (const line of wrapped) {
    if (lineY < CONTENT_BOTTOM + 8) {
      newPage(writer);
      lineY = writer.y;
    }
    textAt(writer, line, MARGIN + 10, lineY, writer.fonts.regular, 7.5, MUTED);
    lineY -= 10;
  }
  writer.y = lineY - 6;
}

function warningCard(writer: Writer, title: string, detail: string) {
  const lines = wrapText(safeText(detail), writer.fonts.regular, 7.5, PAGE_WIDTH - MARGIN * 2 - 28);
  const height = 28 + lines.length * 10;
  ensureSpace(writer, height);
  writer.page.drawRectangle({
    x: MARGIN,
    y: writer.y - height,
    width: PAGE_WIDTH - MARGIN * 2,
    height,
    color: WARNING,
  });
  writer.page.drawRectangle({
    x: MARGIN,
    y: writer.y - height,
    width: 4,
    height,
    color: RED,
  });
  textAt(writer, title, MARGIN + 12, writer.y - 17, writer.fonts.bold, 9, INK);
  lines.forEach((line, index) =>
    textAt(writer, line, MARGIN + 12, writer.y - 31 - index * 10, writer.fonts.regular, 7.5, MUTED),
  );
  writer.y -= height + 7;
}

function startSection(writer: Writer, title: string, kicker?: string) {
  newPage(writer);
  writer.sectionTitle = title;
  if (kicker) {
    text(writer, kicker, {
      font: writer.fonts.mono,
      size: 7.5,
      color: GOLD,
      characterSpacing: 0.5,
    });
  }
  text(writer, title, {
    font: writer.fonts.bold,
    size: 17,
    color: PRIMARY,
    lineHeight: 21,
  });
  writer.y -= 3;
}

function newPage(writer: Writer) {
  writer.page = writer.document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  writer.y = PAGE_HEIGHT - MARGIN;
}

function ensureSpace(writer: Writer, height: number) {
  if (writer.y - height < CONTENT_BOTTOM) newPage(writer);
}

function subheading(writer: Writer, value: string) {
  ensureSpace(writer, 28);
  writer.y -= 7;
  text(writer, value, {
    font: writer.fonts.bold,
    size: 10.5,
    color: INK,
    lineHeight: 14,
  });
}

function paragraph(
  writer: Writer,
  value: string,
  options: { color?: ReturnType<typeof rgb>; size?: number } = {},
) {
  text(writer, value, {
    size: options.size ?? 8.5,
    color: options.color ?? INK,
    lineHeight: (options.size ?? 8.5) * 1.4,
  });
  writer.y -= 3;
}

function numberedLine(writer: Writer, number: number, value: string) {
  paragraph(writer, `${number}. ${value}`);
}

function infoRow(writer: Writer, left: string, right: string) {
  ensureSpace(writer, 22);
  writer.page.drawLine({
    start: { x: MARGIN, y: writer.y + 2 },
    end: { x: PAGE_WIDTH - MARGIN, y: writer.y + 2 },
    color: RULE,
    thickness: 0.5,
  });
  textAt(writer, left, MARGIN, writer.y - 12, writer.fonts.bold, 8, PRIMARY);
  textAt(writer, right, 170, writer.y - 12, writer.fonts.regular, 8, INK);
  writer.y -= 22;
}

function text(
  writer: Writer,
  value: string,
  options: {
    font?: PDFFont;
    size?: number;
    color?: ReturnType<typeof rgb>;
    maxWidth?: number;
    lineHeight?: number;
    characterSpacing?: number;
  } = {},
) {
  const font = options.font ?? writer.fonts.regular;
  const size = options.size ?? 8.5;
  const lineHeight = options.lineHeight ?? size * 1.35;
  const maxWidth = options.maxWidth ?? PAGE_WIDTH - MARGIN * 2;
  const lines = wrapText(safeText(value), font, size, maxWidth);
  ensureSpace(writer, lines.length * lineHeight);
  for (const line of lines) {
    writer.page.drawText(line, {
      x: MARGIN,
      y: writer.y - size,
      font,
      size,
      color: options.color ?? INK,
    });
    writer.y -= lineHeight;
  }
}

function textAt(
  writer: Writer,
  value: string,
  x: number,
  y: number,
  font: PDFFont,
  size: number,
  color: ReturnType<typeof rgb>,
) {
  writer.page.drawText(safeText(value), { x, y, font, size, color });
}

function wrapText(value: string, font: PDFFont, size: number, maxWidth: number) {
  const paragraphs = value.replace(/\r/g, "").split("\n");
  const lines: string[] = [];
  for (const paragraphValue of paragraphs) {
    const words = paragraphValue.split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push("");
      continue;
    }
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else if (current) {
        lines.push(current);
        current = word;
      } else {
        lines.push(word.slice(0, 90));
        current = word.slice(90);
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function addFooters(writer: Writer) {
  const pages = writer.document.getPages();
  pages.forEach((page, index) => {
    page.drawLine({
      start: { x: MARGIN, y: 33 },
      end: { x: PAGE_WIDTH - MARGIN, y: 33 },
      thickness: 0.5,
      color: RULE,
    });
    page.drawText(
      safeText(`Future of STEM / ${writer.model.semester.termName}`),
      {
        x: MARGIN,
        y: 20,
        font: writer.fonts.regular,
        size: 7,
        color: MUTED,
      },
    );
    const pageLabel = `${index + 1} / ${pages.length}`;
    page.drawText(pageLabel, {
      x: PAGE_WIDTH - MARGIN - writer.fonts.regular.widthOfTextAtSize(pageLabel, 7),
      y: 20,
      font: writer.fonts.regular,
      size: 7,
      color: MUTED,
    });
  });
}


function sortEvents(a: SemesterEvent, b: SemesterEvent) {
  return (
    a.startDate.localeCompare(b.startDate)
    || (a.startTime || "").localeCompare(b.startTime || "")
    || a.title.localeCompare(b.title)
  );
}

function groupByMonth(events: SemesterEvent[]) {
  const groups = new Map<string, SemesterEvent[]>();
  for (const event of events) {
    const date = new Date(`${event.startDate}T12:00:00Z`);
    const label = date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
    groups.set(label, [...(groups.get(label) || []), event]);
  }
  return groups;
}

function busiestWeeks(events: SemesterEvent[]): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const event of events) {
    const date = new Date(`${event.startDate}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() - date.getUTCDay());
    const label = `Week of ${date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    })}`;
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  return [...counts.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  );
}

function safeText(value: string) {
  return value
    .replace(/[–—]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, "...")
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "?");
}
