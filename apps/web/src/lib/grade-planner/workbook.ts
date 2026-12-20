const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const SHEET_NAMES = ["Start Here", "Course Summary", "Coursework", "Scenarios", "Sources & Audit"] as const;

export interface GradeCourseV2WorkbookAssignment {
  id: string;
  title: string;
  status: string;
  earnedPoints: number | null;
  possiblePoints: number | null;
  hypotheticalPoints: number | null;
  reviewState: string;
  originalRow: unknown;
  source: unknown;
}

export interface GradeCourseV2WorkbookInput {
  schemaVersion: 2;
  courseName: string;
  targetPercent: number | null;
  simplePointsConfirmed: boolean;
  assignments: GradeCourseV2WorkbookAssignment[];
  unresolved: unknown[];
  updatedAt: string;
}

type Cell =
  | { kind: "string"; value: string; style?: number }
  | { kind: "number"; value: number | null; style?: number }
  | { kind: "boolean"; value: boolean; style?: number }
  | { kind: "formula"; value: string; style?: number };

/** Creates a macro-free, browser-local workbook without network access. */
export async function generateGradePlannerWorkbook(course: GradeCourseV2WorkbookInput): Promise<Blob> {
  if (course.schemaVersion !== 2) throw new Error("Grade Planner workbook export requires schema version 2.");
  const { zipSync, strToU8 } = await import("fflate");
  const lastRow = Math.max(2, course.assignments.length + 1);
  const files: Record<string, Uint8Array> = {
    "[Content_Types].xml": strToU8(contentTypesXml()),
    "_rels/.rels": strToU8(rootRelationshipsXml()),
    "docProps/core.xml": strToU8(corePropertiesXml(course.updatedAt)),
    "docProps/app.xml": strToU8(appPropertiesXml()),
    "xl/workbook.xml": strToU8(workbookXml()),
    "xl/_rels/workbook.xml.rels": strToU8(workbookRelationshipsXml()),
    "xl/styles.xml": strToU8(stylesXml()),
    "xl/worksheets/sheet1.xml": strToU8(startHereXml()),
    "xl/worksheets/sheet2.xml": strToU8(summaryXml(course, lastRow)),
    "xl/worksheets/sheet3.xml": strToU8(courseworkXml(course)),
    "xl/worksheets/sheet4.xml": strToU8(scenariosXml(course)),
    "xl/worksheets/sheet5.xml": strToU8(auditXml(course)),
  };
  const bytes = zipSync(files, { level: 6 });
  return new Blob([bytes.slice().buffer], { type: XLSX_MIME });
}

function startHereXml(): string {
  return worksheetXml([
    [str("FUTURE OF STEM GRADE PLANNER", 1)],
    [str("Browser-local planning workbook", 2)],
    [],
    [str("How to use this workbook", 6)],
    [str("1. Review Course Summary before making decisions.")],
    [str("2. Coursework contains actual imported or entered values. Do not replace actual results with scenarios.")],
    [str("3. Edit only the gold cells in Scenarios to test hypothetical remaining scores.")],
    [str("4. Check Sources & Audit and resolve every review item against the syllabus or official gradebook.")],
    [],
    [str("Scope and safety", 6)],
    [str("This workbook supports one straightforward ordinary-points course. It does not model weighted categories, drops, curves, replacement rules, or extra credit.")],
    [str("Planning estimates are not official grades. Confirm important decisions with the syllabus, gradebook, or instructor.")],
    [str("The workbook contains no macros, external links, data connections, or hidden sheets.")],
  ], [34, 105]);
}

function summaryXml(course: GradeCourseV2WorkbookInput, lastRow: number): string {
  const coursework = `'Coursework'!`;
  const scenarios = `'Scenarios'!`;
  return worksheetXml([
    [str("COURSE SUMMARY", 1)],
    [str("Course", 6), str(course.courseName)],
    [str("Points-based course confirmed", 6), bool(course.simplePointsConfirmed)],
    [],
    [str("Actual results", 2)],
    [str("Earned points on graded work", 6), formula(`SUMIF(${coursework}C2:C${lastRow},\"graded\",${coursework}D2:D${lastRow})`)],
    [str("Possible points on graded work", 6), formula(`SUMIF(${coursework}C2:C${lastRow},\"graded\",${coursework}E2:E${lastRow})`)],
    [str("Actual current percent", 6), formula("IFERROR(B6/B7,0)", 4)],
    [],
    [str("Known remaining work", 2)],
    [str("Remaining possible points", 6), formula(`SUMIF(${coursework}C2:C${lastRow},\"ungraded\",${coursework}E2:E${lastRow})`)],
    [str("Target percent", 6), num(course.targetPercent === null ? null : course.targetPercent / 100, 4)],
    [str("Points needed on known remaining work", 6), formula("MAX(0,B12*(B7+B11)-B6)")],
    [str("Average needed on known remaining work", 6), formula("IFERROR(B13/B11,0)", 4)],
    [],
    [str("Scenario results", 2)],
    [str("Projected earned points", 6), formula(`SUM(${scenarios}F2:F${lastRow})`)],
    [str("Projected possible points", 6), formula(`SUM(${scenarios}C2:C${lastRow})`)],
    [str("Projected final percent", 6), formula("IFERROR(B17/B18,0)", 4)],
    [],
    [str("Formula note", 6), str("Summary formulas include status=graded in Actual and status=ungraded in Remaining. Review other statuses in Coursework and Sources & Audit.", 5)],
  ], [43, 72]);
}

function courseworkXml(course: GradeCourseV2WorkbookInput): string {
  const rows: Cell[][] = [[
    str("ID", 6), str("Title", 6), str("Status", 6), str("Actual earned", 6), str("Possible", 6),
    str("Actual percent", 6), str("Review state", 6), str("Original row", 6), str("Source", 6),
  ]];
  for (let index = 0; index < course.assignments.length; index += 1) {
    const item = course.assignments[index];
    const row = index + 2;
    rows.push([
      str(item.id), str(item.title), str(item.status), num(item.earnedPoints), num(item.possiblePoints),
      formula(`IFERROR(D${row}/E${row},0)`, 4), str(item.reviewState, item.reviewState === "confirmed" ? 0 : 5),
      str(serializeAuditValue(item.originalRow)), str(serializeAuditValue(item.source)),
    ]);
  }
  return worksheetXml(rows, [24, 42, 16, 17, 14, 16, 18, 52, 52], `A1:I${Math.max(1, rows.length)}`);
}

function scenariosXml(course: GradeCourseV2WorkbookInput): string {
  const rows: Cell[][] = [[
    str("Title", 6), str("Status", 6), str("Possible", 6), str("Actual earned", 6),
    str("Hypothetical earned (editable)", 6), str("Projected earned", 6), str("Projected percent", 6),
  ]];
  for (let index = 0; index < course.assignments.length; index += 1) {
    const item = course.assignments[index];
    const row = index + 2;
    rows.push([
      str(item.title), str(item.status), num(item.possiblePoints), num(item.earnedPoints), num(item.hypotheticalPoints, 3),
      formula(`IF(E${row}=\"\",IF(D${row}=\"\",0,D${row}),E${row})`), formula(`IFERROR(F${row}/C${row},0)`, 4),
    ]);
  }
  return worksheetXml(rows, [42, 16, 14, 17, 29, 19, 19], `A1:G${Math.max(1, rows.length)}`);
}

function auditXml(course: GradeCourseV2WorkbookInput): string {
  const rows: Cell[][] = [
    [str("SOURCES & AUDIT", 1)],
    [str("Course", 6), str(course.courseName)],
    [str("Schema version", 6), num(course.schemaVersion)],
    [str("Updated at", 6), str(course.updatedAt)],
    [],
    [str("Unresolved items", 2)],
  ];
  if (course.unresolved.length === 0) rows.push([str("None recorded")]);
  else course.unresolved.forEach((item, index) => rows.push([num(index + 1), str(serializeAuditValue(item), 5)]));
  rows.push([], [str("Assignment provenance", 2)], [str("Assignment ID", 6), str("Title", 6), str("Review state", 6), str("Original row", 6), str("Source", 6)]);
  for (const item of course.assignments) {
    rows.push([str(item.id), str(item.title), str(item.reviewState), str(serializeAuditValue(item.originalRow)), str(serializeAuditValue(item.source))]);
  }
  return worksheetXml(rows, [24, 42, 18, 58, 58]);
}

function worksheetXml(rows: Cell[][], widths: number[], autoFilter?: string): string {
  const rowXml = rows.map((row, index) => `<row r="${index + 1}">${row.map((cell, column) => cellXml(cell, `${columnName(column + 1)}${index + 1}`)).join("")}</row>`).join("");
  const cols = widths.map((width, index) => `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${cols}</cols><sheetData>${rowXml}</sheetData>${autoFilter ? `<autoFilter ref="${autoFilter}"/>` : ""}<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`;
}

function cellXml(cell: Cell, reference: string): string {
  const style = cell.style ? ` s="${cell.style}"` : "";
  if (cell.kind === "formula") return `<c r="${reference}"${style}><f>${escapeXml(cell.value)}</f><v>0</v></c>`;
  if (cell.kind === "number") return cell.value === null || !Number.isFinite(cell.value) ? `<c r="${reference}"${style}/>` : `<c r="${reference}"${style}><v>${cell.value}</v></c>`;
  if (cell.kind === "boolean") return `<c r="${reference}" t="b"${style}><v>${cell.value ? 1 : 0}</v></c>`;
  return `<c r="${reference}" t="inlineStr"${style}><is><t xml:space="preserve">${escapeXml(neutralizeSpreadsheetText(cell.value))}</t></is></c>`;
}

function str(value: string, style?: number): Cell { return { kind: "string", value, style }; }
function num(value: number | null, style?: number): Cell { return { kind: "number", value, style }; }
function bool(value: boolean, style?: number): Cell { return { kind: "boolean", value, style }; }
function formula(value: string, style?: number): Cell { return { kind: "formula", value, style }; }

function neutralizeSpreadsheetText(value: string): string {
  const formulaLike = /^[\s\u0000-\u001f]*[=+\-@]/.test(value);
  const xmlSafe = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ");
  return formulaLike ? `'${xmlSafe}` : xmlSafe;
}

function serializeAuditValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return "";
  try { return JSON.stringify(value); } catch { return "[unavailable]"; }
}

function columnName(column: number): string {
  let result = "";
  while (column > 0) { column -= 1; result = String.fromCharCode(65 + column % 26) + result; column = Math.floor(column / 26); }
  return result;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function workbookXml(): string {
  const sheets = SHEET_NAMES.map((name, index) => `<sheet name="${escapeXml(name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>${sheets}</sheets><calcPr calcId="191029" calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"/></workbook>`;
}

function workbookRelationshipsXml(): string {
  const sheets = SHEET_NAMES.map((_, index) => `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets}<Relationship Id="rId6" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
}

function rootRelationshipsXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`;
}

function contentTypesXml(): string {
  const sheets = SHEET_NAMES.map((_, index) => `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`;
}

function stylesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.00%"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Aptos"/></font><font><b/><sz val="18"/><color rgb="FF006B63"/><name val="Aptos Display"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Aptos"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF006B63"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFE7A3"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFE5E5"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFB5B5B5"/></left><right style="thin"><color rgb="FFB5B5B5"/></right><top style="thin"><color rgb="FFB5B5B5"/></top><bottom style="thin"><color rgb="FFB5B5B5"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1"/><xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
}

function corePropertiesXml(updatedAt: string): string {
  const timestamp = /^\d{4}-\d{2}-\d{2}T/.test(updatedAt) ? updatedAt : new Date(0).toISOString();
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>Grade Planner Workbook</dc:title><dc:creator>Future of STEM</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${escapeXml(timestamp)}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${escapeXml(timestamp)}</dcterms:modified></cp:coreProperties>`;
}

function appPropertiesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"><Application>Future of STEM</Application><DocSecurity>0</DocSecurity><ScaleCrop>false</ScaleCrop><HeadingPairs><vt:vector size="2" baseType="variant"><vt:variant><vt:lpstr>Worksheets</vt:lpstr></vt:variant><vt:variant><vt:i4>5</vt:i4></vt:variant></vt:vector></HeadingPairs><TitlesOfParts><vt:vector size="5" baseType="lpstr">${SHEET_NAMES.map((name) => `<vt:lpstr>${escapeXml(name)}</vt:lpstr>`).join("")}</vt:vector></TitlesOfParts><LinksUpToDate>false</LinksUpToDate><SharedDoc>false</SharedDoc><HyperlinksChanged>false</HyperlinksChanged><AppVersion>1.0</AppVersion></Properties>`;
}
