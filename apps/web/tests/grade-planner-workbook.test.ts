import { describe, expect, it } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { generateGradePlannerWorkbook, type GradeCourseV2WorkbookInput } from "@/lib/grade-planner/workbook";

const course: GradeCourseV2WorkbookInput = {
  schemaVersion: 2,
  courseName: "  =HYPERLINK(\"https://evil.invalid\")",
  targetPercent: 90,
  simplePointsConfirmed: true,
  assignments: [
    { id: "a-1", title: "+SUM(1,1)", status: "graded", earnedPoints: 42, possiblePoints: 50, hypotheticalPoints: null, reviewState: "confirmed", originalRow: "@A1", source: { fileName: "grades.csv", row: 2 } },
    { id: "a-2", title: "\t-2+3", status: "ungraded", earnedPoints: null, possiblePoints: 50, hypotheticalPoints: 45, reviewState: "needs_review", originalRow: { raw: "=cmd|' /C calc'!A0" }, source: "syllabus.pdf page 3" },
  ],
  unresolved: ["=WEBSERVICE(\"https://evil.invalid\")"],
  updatedAt: "2026-08-02T12:00:00.000Z",
};

async function archive() {
  const blob = await generateGradePlannerWorkbook(course);
  return { blob, files: unzipSync(new Uint8Array(await blob.arrayBuffer())) };
}

function text(files: Record<string, Uint8Array>, path: string): string { return strFromU8(files[path]); }

describe("Grade Planner workbook export", () => {
  it("creates the exact visible, macro-free workbook package", async () => {
    const { blob, files } = await archive();
    expect(blob.type).toBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    expect(Object.keys(files).sort()).toEqual([
      "[Content_Types].xml", "_rels/.rels", "docProps/app.xml", "docProps/core.xml", "xl/_rels/workbook.xml.rels",
      "xl/styles.xml", "xl/workbook.xml", "xl/worksheets/sheet1.xml", "xl/worksheets/sheet2.xml",
      "xl/worksheets/sheet3.xml", "xl/worksheets/sheet4.xml", "xl/worksheets/sheet5.xml",
    ]);
    const workbook = text(files, "xl/workbook.xml");
    expect([...workbook.matchAll(/<sheet name="([^"]+)"/g)].map((match) => match[1])).toEqual(["Start Here", "Course Summary", "Coursework", "Scenarios", "Sources &amp; Audit"]);
    expect(workbook).not.toMatch(/state="hidden|veryHidden/i);
    const all = Object.entries(files).map(([name, bytes]) => `${name}\n${strFromU8(bytes)}`).join("\n");
    expect(all).not.toMatch(/vbaProject|externalLink|connections\.xml|TargetMode="External"|macrosEnabled/i);
  });

  it("keeps every imported string inert, including whitespace-prefixed payloads", async () => {
    const { files } = await archive();
    const xml = [3, 4, 5].map((number) => text(files, `xl/worksheets/sheet${number}.xml`)).join("\n");
    expect(xml).toContain("&apos;  =HYPERLINK");
    expect(xml).toContain("&apos;+SUM(1,1)");
    expect(xml).toContain("&apos;\t-2+3");
    expect(xml).toContain("&apos;@A1");
    expect(xml).toContain("&quot;=cmd|");
    expect(xml).toContain("&apos;=WEBSERVICE");
    const formulas = [...xml.matchAll(/<f>(.*?)<\/f>/g)].map((match) => match[1]);
    expect(formulas.join(" ")).not.toMatch(/HYPERLINK|WEBSERVICE|cmd|SUM\(1,1\)/i);
  });

  it("uses only application-owned formulas with correct arithmetic references", async () => {
    const { files } = await archive();
    const summary = text(files, "xl/worksheets/sheet2.xml");
    const coursework = text(files, "xl/worksheets/sheet3.xml");
    const scenarios = text(files, "xl/worksheets/sheet4.xml");
    expect(summary).toContain("SUMIF(&apos;Coursework&apos;!C2:C3,&quot;graded&quot;,&apos;Coursework&apos;!D2:D3)");
    expect(summary).toContain("SUMIF(&apos;Coursework&apos;!C2:C3,&quot;ungraded&quot;,&apos;Coursework&apos;!E2:E3)");
    expect(summary).toContain("MAX(0,B12*(B7+B11)-B6)");
    expect(summary).toContain("SUM(&apos;Scenarios&apos;!F2:F3)");
    expect(coursework).toContain("IFERROR(D2/E2,0)");
    expect(scenarios).toContain("IF(E2=&quot;&quot;,IF(D2=&quot;&quot;,0,D2),E2)");
    expect(scenarios).toMatch(/<c r="E2" s="3"\/>/);
    expect(scenarios).toMatch(/<c r="E3" s="3"><v>45<\/v><\/c>/);
    expect(text(files, "xl/workbook.xml")).toContain("fullCalcOnLoad=\"1\"");
  });

  it("rejects a non-v2 course", async () => {
    await expect(generateGradePlannerWorkbook({ ...course, schemaVersion: 1 as 2 })).rejects.toThrow(/schema version 2/i);
  });
});
