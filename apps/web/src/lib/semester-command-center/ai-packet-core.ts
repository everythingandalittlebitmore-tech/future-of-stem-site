import type { PDFFont, PDFDocument as PdfLibDocument, PDFPage } from "pdf-lib";
import { stableId } from "./schema";
import type {
  AiHandoffMode,
  AiPacketBundleResult,
  AiPacketPart,
  AiPacketProgress,
  AiPacketSourceRange,
  ProcessedFile,
  SemesterSettings,
} from "./types";

const LETTER: [number, number] = [612, 792];
const GUIDE_PAGES = 2;
const DUCK_SOURCE_PAGES_PER_PACKET = 13;
const GEMINI_MAX_BYTES = 100 * 1024 * 1024;

type ProgressHandler = (progress: AiPacketProgress) => void;

interface SourceBuildResult {
  bytes: Uint8Array;
  ranges: AiPacketSourceRange[];
  pageCount: number;
  evidencePageCount: number;
}

export async function buildAiPacketBundle(
  mode: AiHandoffMode,
  semester: SemesterSettings,
  files: ProcessedFile[],
  onProgress?: ProgressHandler,
): Promise<AiPacketBundleResult> {
  if (!files.length) throw new Error("Add at least one source file before building an AI packet.");
  const failed = files.filter((file) => file.status === "failed");
  if (failed.length) throw new Error(`Replace or remove files that could not be read: ${failed.map((file) => file.fileName).join(", ")}.`);

  onProgress?.({ phase: "preparing", completed: 0, total: files.length + 2, label: "Preparing your private local packet..." });
  const source = await buildSourceDocument(files, (completed, label) => {
    onProgress?.({ phase: "copying", completed, total: files.length + 2, label });
  });

  const chunks = mode === "duck"
    ? chunkIndexes(source.pageCount, DUCK_SOURCE_PAGES_PER_PACKET)
    : [{ start: 0, end: source.pageCount - 1 }];
  const parts: AiPacketPart[] = [];

  for (let index = 0; index < chunks.length; index += 1) {
    const chunk = chunks[index];
    onProgress?.({
      phase: "packaging",
      completed: files.length,
      total: files.length + 2,
      label: mode === "duck" && chunks.length > 1
        ? `Building no-sign-in packet ${index + 1} of ${chunks.length}...`
        : "Combining every source into one PDF...",
    });
    const sourceRanges = rangesForChunk(source.ranges, chunk.start, chunk.end);
    const blob = await buildPartPdf({
      mode,
      semester,
      sourceBytes: source.bytes,
      sourcePageStart: chunk.start,
      sourcePageEnd: chunk.end,
      sourceRanges,
      partNumber: index + 1,
      partCount: chunks.length,
    });
    const expectedPages = GUIDE_PAGES + chunk.end - chunk.start + 1;
    onProgress?.({ phase: "verifying", completed: files.length + 1, total: files.length + 2, label: `Verifying packet ${index + 1} of ${chunks.length}...` });
    await verifyAiPacketPdf(blob, expectedPages);
    parts.push({
      id: stableId(`${mode}:${semester.termName}:${index + 1}:${source.pageCount}`),
      fileName: packetFileName(mode, semester.termName, index + 1, chunks.length),
      blob,
      pageCount: expectedPages,
      partNumber: index + 1,
      partCount: chunks.length,
      sourcePageStart: chunk.start + 1,
      sourcePageEnd: chunk.end + 1,
      sourceRanges,
    });
  }

  const warnings: string[] = [];
  if (mode === "gemini" && parts[0].blob.size > GEMINI_MAX_BYTES) {
    warnings.push("The combined packet is larger than Gemini's documented 100 MB non-video upload limit. Use the no-sign-in split packets or reduce the source files.");
  }
  onProgress?.({ phase: "ready", completed: files.length + 2, total: files.length + 2, label: `${parts.length} verified PDF packet${parts.length === 1 ? "" : "s"} ready.` });
  return { mode, parts, totalSourcePages: source.evidencePageCount, generatedAt: new Date().toISOString(), warnings };
}

export function buildProviderPrompt(mode: AiHandoffMode, partNumber = 1, partCount = 1): string {
  const packetContext = mode === "duck" && partCount > 1
    ? `This is packet ${partNumber} of ${partCount}. Analyze only this packet; the Semester Command Center will merge your JSON with the other packet results.`
    : "Analyze the complete attached Semester Command Center PDF.";
  return [
    packetContext,
    "Begin now. Do not ask what I want you to do.",
    "Use every source page and follow the instructions and JSON contract on pages 1-2.",
    "Extract courses, recurring meetings, dated academic events, policies, links, grading information, and unresolved uncertainty.",
    "Never invent or silently correct dates, times, course associations, or event types.",
    "Return exactly one JSON object with courses, events, and unresolved. No Markdown fences, explanation, greeting, or follow-up question.",
  ].join(" ");
}

export function buildRepairPrompt(): string {
  return "Repair your previous response now. Return exactly one complete valid JSON object matching the attached packet's contract. Keep all extracted facts unchanged. Remove Markdown fences and commentary. Do not ask questions or omit uncertain records; place uncertainty in unresolved and set needsReview true.";
}

export async function generateAiPacketZip(bundle: AiPacketBundleResult): Promise<Blob> {
  const { zipSync, strToU8 } = await import("fflate");
  const files: Record<string, Uint8Array> = {};
  for (const part of bundle.parts) files[part.fileName] = new Uint8Array(await part.blob.arrayBuffer());
  files["READ-ME-FIRST.txt"] = strToU8([
    "FUTURE OF STEM - SEMESTER COMMAND CENTER",
    "",
    "Upload the numbered PDFs to Duck.ai one at a time without signing in.",
    "Paste the copied no-sign-in prompt with each packet.",
    "Bring each JSON response back in the same order. The app merges and validates the results.",
    "",
    "No source file was uploaded to Future of STEM while this ZIP was created.",
  ].join("\n"));
  const bytes = zipSync(files, { level: 6 });
  return new Blob([bytes.slice().buffer], { type: "application/zip" });
}

export async function verifyAiPacketPdf(blob: Blob, expectedPageCount: number): Promise<void> {
  if (blob.type !== "application/pdf" || blob.size < 500) throw new Error("The generated packet is not a valid PDF download.");
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  if (typeof window !== "undefined") pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) });
  try {
    const document = await loadingTask.promise;
    if (document.numPages !== expectedPageCount) {
      throw new Error(`Packet verification expected ${expectedPageCount} pages but found ${document.numPages}.`);
    }
    const cover = await document.getPage(1);
    const content = await cover.getTextContent();
    const text = content.items.map((item) => "str" in item ? item.str : "").join(" ");
    if (!text.includes("SEMESTER COMMAND CENTER") || !text.includes("AI SOURCE PACKET")) {
      throw new Error("Packet verification could not find the required cover markers.");
    }
  } finally {
    await loadingTask.destroy();
  }
}

async function buildSourceDocument(
  files: ProcessedFile[],
  onFile: (completed: number, label: string) => void,
): Promise<SourceBuildResult> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const output = await PDFDocument.create();
  const font = await output.embedFont(StandardFonts.Helvetica);
  const bold = await output.embedFont(StandardFonts.HelveticaBold);
  const ranges: AiPacketSourceRange[] = [];
  const hasScheduleAndSyllabus = files.some((file) => file.classification === "schedule")
    && files.some((file) => file.classification === "syllabus");
  const order: Record<string, number> = { schedule: 0, syllabus: 1, other: 2 };
  const orderedFiles = [...files].sort((left, right) => order[left.classification] - order[right.classification]);
  let activeSection: ProcessedFile["classification"] | undefined;
  let evidencePageCount = 0;

  for (let index = 0; index < orderedFiles.length; index += 1) {
    const file = orderedFiles[index];
    if (hasScheduleAndSyllabus && file.classification !== activeSection) {
      addSectionDivider(output, file.classification, font, bold, rgb);
      activeSection = file.classification;
    }
    const firstSourcePage = output.getPageCount() + 1;
    onFile(index, `Adding ${file.fileName}...`);
    const extension = file.fileName.split(".").pop()?.toLowerCase();

    if (extension === "pdf") {
      const input = await PDFDocument.load(await file.file.arrayBuffer(), { updateMetadata: false });
      const copied = await output.copyPages(input, input.getPageIndices());
      copied.forEach((page) => output.addPage(page));
    } else if (["png", "jpg", "jpeg", "webp"].includes(extension || "")) {
      await addImagePage(output, file, font, bold, rgb);
    } else if (extension === "docx" || extension === "txt") {
      addTextPages(output, file.fileName, file.extractedText, font, bold, rgb);
    } else {
      throw new Error(`${file.fileName} is not a supported packet source.`);
    }

    const lastSourcePage = output.getPageCount();
    if (lastSourcePage < firstSourcePage) throw new Error(`${file.fileName} did not produce any packet pages.`);
    ranges.push({ sourceId: file.id, fileName: file.fileName, classification: file.classification, firstSourcePage, lastSourcePage });
    evidencePageCount += lastSourcePage - firstSourcePage + 1;
    onFile(index + 1, `Added ${file.fileName}.`);
  }

  if (!output.getPageCount()) throw new Error("No readable pages were available for the AI packet.");
  const bytes = await output.save();
  return { bytes, ranges, pageCount: output.getPageCount(), evidencePageCount };
}

async function buildPartPdf({
  mode,
  semester,
  sourceBytes,
  sourcePageStart,
  sourcePageEnd,
  sourceRanges,
  partNumber,
  partCount,
}: {
  mode: AiHandoffMode;
  semester: SemesterSettings;
  sourceBytes: Uint8Array;
  sourcePageStart: number;
  sourcePageEnd: number;
  sourceRanges: AiPacketSourceRange[];
  partNumber: number;
  partCount: number;
}): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const output = await PDFDocument.create();
  const font = await output.embedFont(StandardFonts.Helvetica);
  const bold = await output.embedFont(StandardFonts.HelveticaBold);
  addGuidePages(output, semester, sourceRanges, mode, partNumber, partCount, font, bold, rgb);

  const source = await PDFDocument.load(sourceBytes, { updateMetadata: false });
  const indexes = Array.from({ length: sourcePageEnd - sourcePageStart + 1 }, (_, index) => sourcePageStart + index);
  const pages = await output.copyPages(source, indexes);
  pages.forEach((page) => output.addPage(page));

  const label = mode === "duck" && partCount > 1 ? `Packet ${partNumber} of ${partCount}` : "Complete packet";
  output.setTitle(`${semester.termName} Semester Command Center AI Source Packet - ${label}`);
  output.setAuthor("Future of STEM");
  output.setSubject("Browser-local semester source compilation for student-directed AI analysis");
  output.setCreator("Future of STEM Semester Command Center");
  output.setProducer("pdf-lib - browser local");
  const bytes = await output.save();
  return new Blob([bytes.slice().buffer], { type: "application/pdf" });
}

function addGuidePages(
  document: PdfLibDocument,
  semester: SemesterSettings,
  ranges: AiPacketSourceRange[],
  mode: AiHandoffMode,
  partNumber: number,
  partCount: number,
  font: PDFFont,
  bold: PDFFont,
  rgb: typeof import("pdf-lib")["rgb"],
): void {
  const paper = rgb(0.969, 0.953, 0.91);
  const ink = rgb(0.086, 0.129, 0.122);
  const mint = rgb(0, 0.42, 0.388);
  const gold = rgb(0.93, 0.72, 0.18);
  const cover = document.addPage(LETTER);
  cover.drawRectangle({ x: 0, y: 0, width: LETTER[0], height: LETTER[1], color: paper });
  cover.drawRectangle({ x: 0, y: 0, width: 18, height: LETTER[1], color: mint });
  cover.drawRectangle({ x: 48, y: 665, width: 72, height: 6, color: gold });
  cover.drawText("FUTURE OF STEM", { x: 48, y: 718, size: 10, font: bold, color: mint });
  cover.drawText("SEMESTER COMMAND CENTER", { x: 48, y: 690, size: 12, font: bold, color: ink });
  cover.drawText("AI SOURCE PACKET", { x: 48, y: 610, size: 30, font: bold, color: ink });
  cover.drawText(safeText(semester.termName || "Semester"), { x: 48, y: 565, size: 22, font: bold, color: mint });
  cover.drawText(safeText(semester.school || "School not specified"), { x: 48, y: 537, size: 13, font, color: ink });
  cover.drawText(`${semester.startDate} to ${semester.endDate}  /  ${safeText(semester.timeZone)}`, { x: 48, y: 510, size: 10, font, color: ink });
  const packetLabel = mode === "gemini" ? "RECOMMENDED SIGN-IN PACKET" : partCount > 1 ? `NO-SIGN-IN PACKET ${partNumber} OF ${partCount}` : "NO-SIGN-IN PACKET";
  cover.drawText(packetLabel, { x: 48, y: 462, size: 11, font: bold, color: mint });
  cover.drawText("This PDF was assembled locally in your browser. Future of STEM did not receive these files.", { x: 48, y: 435, size: 9, font, color: ink });
  cover.drawText("SOURCE MANIFEST", { x: 48, y: 392, size: 11, font: bold, color: ink });
  let y = 370;
  for (const range of ranges.slice(0, 15)) {
    const pages = range.firstSourcePage === range.lastSourcePage ? `source page ${range.firstSourcePage}` : `source pages ${range.firstSourcePage}-${range.lastSourcePage}`;
    const kind = range.classification === "schedule" ? "SCHEDULE" : range.classification === "syllabus" ? "SYLLABUS" : "SOURCE";
    cover.drawText(safeText(truncate(`${kind} / ${range.fileName}`, 58)), { x: 55, y, size: 8.5, font: bold, color: ink });
    cover.drawText(pages, { x: 400, y, size: 8, font, color: ink });
    y -= 18;
  }
  cover.drawText("Upload this PDF with the short prompt from the Semester Command Center.", { x: 48, y: 54, size: 9, font: bold, color: ink });
  cover.drawText("Page 1 of packet", { x: 465, y: 30, size: 8, font, color: ink });

  const guide = document.addPage(LETTER);
  guide.drawRectangle({ x: 0, y: 0, width: LETTER[0], height: LETTER[1], color: paper });
  guide.drawRectangle({ x: 0, y: 746, width: LETTER[0], height: 46, color: mint });
  guide.drawText("AI INSTRUCTIONS AND JSON CONTRACT", { x: 42, y: 763, size: 13, font: bold, color: rgb(1, 1, 1) });
  drawWrapped(guide, "TASK", 42, 718, 11, bold, ink, 528);
  let guideY = drawWrapped(guide, "Analyze every source page now. The packet places CLASS SCHEDULE EVIDENCE before SYLLABUS EVIDENCE. Use the schedule section for enrolled classes and recurring meetings; use syllabi for deadlines and course facts. Do not ask the student what they want.", 42, 698, 9.5, font, ink, 528);
  guideY = drawWrapped(guide, "NON-NEGOTIABLE RULES", 42, guideY - 10, 11, bold, ink, 528);
  const rules = [
    "Return exactly one JSON object. No Markdown fences, greeting, explanation, or follow-up question.",
    "For schedule grids, locate day/date headers and the time axis before mapping a class block. Ignore device clocks and browser chrome.",
    "Do not infer times from visual position or block height when axis labels are cropped or unclear. Put ambiguity in unresolved.",
    "A dated calendar screenshot may show one week only. Create recurrence only when the block or schedule context supports it.",
    "Never invent or silently correct a date, time, section, association, recurrence, weight, location, or URL.",
    "Use YYYY-MM-DD and 24-hour HH:MM. Keep recurring meetings separate from events and preserve filename, page, and evidence.",
    "Event type must be homework, assignment, quiz, lab, project, presentation, exam, final, or milestone.",
  ];
  for (let index = 0; index < rules.length; index += 1) {
    guideY = drawWrapped(guide, `${index + 1}. ${rules[index]}`, 48, guideY - 7, 8.8, font, ink, 516);
  }
  guideY = drawWrapped(guide, "REQUIRED TOP-LEVEL JSON", 42, guideY - 13, 11, bold, ink, 528);
  const schemaLines = [
    '{ "courses": [{ "id": "stable-id", "code": "", "title": "",',
    '  "instructors": [{ "name": "", "email": "", "officeHours": "" }],',
    '  "meetings": [{ "days": ["Mon"], "startTime": "HH:MM", "endTime": "HH:MM",',
    '    "location": "", "startsOn": "YYYY-MM-DD", "endsOn": "YYYY-MM-DD",',
    '    "needsReview": false, "sourceReferences": [{ "fileName": "", "page": 1, "snippet": "" }] }],',
    '  "importantLinks": [{ "label": "", "url": "" }],',
    '  "gradingCategories": [{ "label": "", "weight": 0 }], "policies": [] }],',
    ' "events": [{ "id": "stable-id", "courseId": "", "title": "", "type": "assignment",',
    '  "startDate": "YYYY-MM-DD", "startTime": "HH:MM", "endDate": "YYYY-MM-DD",',
    '  "endTime": "HH:MM", "allDay": false, "location": "", "confidence": "high",',
    '  "needsReview": false, "conflictNotes": "",',
    '  "sourceReferences": [{ "fileName": "", "page": 1, "snippet": "" }] }],',
    ' "unresolved": ["Information the student must confirm"] }',
  ];
  for (const line of schemaLines) {
    guide.drawText(line, { x: 42, y: guideY, size: 7.4, font, color: ink });
    guideY -= 12;
  }
  guide.drawText(ranges.some((range) => range.classification === "schedule") ? "Class schedule evidence begins first; syllabus evidence follows its divider." : "Source evidence begins on the next page.", { x: 42, y: 45, size: 9, font: bold, color: mint });
  guide.drawText("Page 2 of packet", { x: 465, y: 30, size: 8, font, color: ink });
}

function addSectionDivider(
  document: PdfLibDocument,
  classification: ProcessedFile["classification"],
  font: PDFFont,
  bold: PDFFont,
  rgb: typeof import("pdf-lib")["rgb"],
): void {
  const schedule = classification === "schedule";
  const title = schedule ? "CLASS SCHEDULE EVIDENCE" : classification === "syllabus" ? "SYLLABUS EVIDENCE" : "ADDITIONAL SOURCE EVIDENCE";
  const description = schedule
    ? "Use this section to identify the student's enrolled courses, sections, meeting days, exact times, and locations. Read visible day/date headers and the time axis before interpreting blocks."
    : "Use this section for course deadlines, instructors, grading, policies, links, and course-specific exceptions. Do not use syllabus alternatives to replace the enrolled schedule.";
  const page = document.addPage(LETTER);
  const paper = rgb(0.969, 0.953, 0.91);
  const ink = rgb(0.086, 0.129, 0.122);
  const accent = schedule ? rgb(0, 0.42, 0.388) : rgb(0.78, 0.53, 0.08);
  page.drawRectangle({ x: 0, y: 0, width: LETTER[0], height: LETTER[1], color: paper });
  page.drawRectangle({ x: 0, y: 0, width: 18, height: LETTER[1], color: accent });
  page.drawText(schedule ? "SECTION 1" : "SECTION 2", { x: 48, y: 690, size: 11, font: bold, color: accent });
  page.drawText(title, { x: 48, y: 625, size: 27, font: bold, color: ink });
  drawWrapped(page, description, 48, 575, 12, font, ink, 500);
  page.drawText("The source files for this section begin on the next page.", { x: 48, y: 72, size: 10, font: bold, color: accent });
}
async function addImagePage(
  document: PdfLibDocument,
  file: ProcessedFile,
  font: PDFFont,
  bold: PDFFont,
  rgb: typeof import("pdf-lib")["rgb"],
): Promise<void> {
  const extension = file.fileName.split(".").pop()?.toLowerCase();
  let bytes: Uint8Array<ArrayBufferLike> = new Uint8Array(await file.file.arrayBuffer());
  if (extension === "webp") bytes = await convertWebpToPng(file.file);
  const image = extension === "jpg" || extension === "jpeg"
    ? await document.embedJpg(bytes)
    : await document.embedPng(bytes);
  const landscape = image.width > image.height * 1.25;
  const size: [number, number] = landscape ? [792, 612] : LETTER;
  const page = document.addPage(size);
  page.drawRectangle({ x: 0, y: 0, width: size[0], height: size[1], color: rgb(1, 1, 1) });
  page.drawText(safeText(truncate(file.fileName, 80)), { x: 36, y: size[1] - 30, size: 10, font: bold, color: rgb(0.086, 0.129, 0.122) });
  page.drawText("Schedule image - analyze visually", { x: 36, y: size[1] - 45, size: 7.5, font, color: rgb(0, 0.42, 0.388) });
  const maxWidth = size[0] - 72;
  const maxHeight = size[1] - 96;
  const scale = Math.min(maxWidth / image.width, maxHeight / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  page.drawImage(image, { x: (size[0] - width) / 2, y: 28 + (maxHeight - height) / 2, width, height });
}

function addTextPages(
  document: PdfLibDocument,
  fileName: string,
  text: string,
  font: PDFFont,
  bold: PDFFont,
  rgb: typeof import("pdf-lib")["rgb"],
): void {
  const normalized = safeText(text.trim() || "No readable text was extracted from this document.");
  const paragraphs = normalized.split(/\n+/).map((value) => value.trim()).filter(Boolean);
  let page: PDFPage | undefined;
  let y = 0;
  let sourcePage = 0;
  const nextPage = () => {
    sourcePage += 1;
    page = document.addPage(LETTER);
    page.drawRectangle({ x: 0, y: 0, width: LETTER[0], height: LETTER[1], color: rgb(1, 1, 1) });
    page.drawRectangle({ x: 0, y: 752, width: LETTER[0], height: 40, color: rgb(0.969, 0.953, 0.91) });
    page.drawText(safeText(truncate(fileName, 76)), { x: 42, y: 768, size: 10, font: bold, color: rgb(0.086, 0.129, 0.122) });
    page.drawText(`Rendered text source / page ${sourcePage}`, { x: 430, y: 768, size: 7.5, font, color: rgb(0, 0.42, 0.388) });
    y = 728;
  };
  nextPage();
  for (const paragraph of paragraphs) {
    const lines = wrapLines(paragraph, font, 9.2, 528);
    for (const line of lines) {
      if (y < 46) nextPage();
      page?.drawText(line, { x: 42, y, size: 9.2, font, color: rgb(0.086, 0.129, 0.122) });
      y -= 13;
    }
    y -= 6;
  }
}

async function convertWebpToPng(file: File): Promise<Uint8Array> {
  if (typeof createImageBitmap !== "function" || typeof document === "undefined") {
    throw new Error(`${file.name} uses WEBP and could not be converted in this browser. Replace it with PNG or JPG.`);
  }
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas image conversion is unavailable.");
    context.drawImage(bitmap, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("WEBP conversion failed.")), "image/png"));
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    bitmap.close();
  }
}

function rangesForChunk(ranges: AiPacketSourceRange[], start: number, end: number): AiPacketSourceRange[] {
  const first = start + 1;
  const last = end + 1;
  return ranges
    .filter((range) => range.lastSourcePage >= first && range.firstSourcePage <= last)
    .map((range) => ({
      ...range,
      firstSourcePage: Math.max(range.firstSourcePage, first),
      lastSourcePage: Math.min(range.lastSourcePage, last),
    }));
}

function chunkIndexes(pageCount: number, size: number): Array<{ start: number; end: number }> {
  const chunks: Array<{ start: number; end: number }> = [];
  for (let start = 0; start < pageCount; start += size) chunks.push({ start, end: Math.min(start + size - 1, pageCount - 1) });
  return chunks;
}

function packetFileName(mode: AiHandoffMode, term: string, part: number, count: number): string {
  const safe = fileSafe(term || "semester");
  if (mode === "gemini") return `${safe}-gemini-complete-ai-packet.pdf`;
  const suffix = count > 1 ? `-${String(part).padStart(2, "0")}-of-${String(count).padStart(2, "0")}` : "";
  return `${safe}-duck-no-sign-in-packet${suffix}.pdf`;
}

function drawWrapped(page: PDFPage, text: string, x: number, y: number, size: number, font: PDFFont, color: ReturnType<typeof import("pdf-lib")["rgb"]>, width: number): number {
  for (const line of wrapLines(safeText(text), font, size, width)) {
    page.drawText(line, { x, y, size, font, color });
    y -= size * 1.38;
  }
  return y;
}

function wrapLines(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth || !line) line = candidate;
    else { lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  return lines;
}

function safeText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "");
}

function truncate(value: string, length: number): string {
  return value.length > length ? `${value.slice(0, Math.max(0, length - 3))}...` : value;
}

function fileSafe(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "semester";
}
