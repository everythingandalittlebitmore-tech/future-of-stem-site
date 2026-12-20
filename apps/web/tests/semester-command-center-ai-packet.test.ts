import { describe, expect, it } from "vitest";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { unzipSync } from "fflate";
import { mergeAiPacketModels } from "@/lib/semester-command-center/ai-batch";
import {
  buildAiPacketBundle,
  buildProviderPrompt,
  generateAiPacketZip,
  verifyAiPacketPdf,
} from "@/lib/semester-command-center/ai-packet";
import type { ProcessedFile } from "@/lib/semester-command-center/types";
import { buildSemesterModel } from "./fixtures/semester-command-center/model";

async function syntheticPdf(pageCount: number): Promise<File> {
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.Helvetica);
  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
    const page = document.addPage([612, 792]);
    page.drawText(`Synthetic syllabus page ${pageNumber}`, { x: 50, y: 720, size: 18, font });
    page.drawText(`CPSC 1010 assignment ${pageNumber} due September ${Math.min(pageNumber, 28)}, 2026.`, { x: 50, y: 680, size: 11, font });
  }
  const bytes = await document.save();
  return new File([bytes.slice().buffer], "synthetic-syllabus.pdf", { type: "application/pdf" });
}

async function processedPdf(pageCount: number): Promise<ProcessedFile> {
  const file = await syntheticPdf(pageCount);
  return {
    id: "synthetic-pdf",
    file,
    fileName: file.name,
    mimeType: file.type,
    size: file.size,
    pageCount,
    classification: "syllabus",
    status: "text-extracted",
    extractedText: "Synthetic selectable syllabus text.",
  };
}

function processedSchedule(): ProcessedFile {
  const bytes = Uint8Array.from(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9WlZk+0AAAAASUVORK5CYII=", "base64"));
  const file = new File([bytes], "weekly-grid.png", { type: "image/png" });
  return {
    id: "synthetic-schedule",
    file,
    fileName: file.name,
    mimeType: file.type,
    size: file.size,
    pageCount: 1,
    classification: "schedule",
    status: "visual-required",
    extractedText: "",
  };
}

async function packetPageText(blob: Blob, pageNumber: number): Promise<string> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) });
  try {
    const document = await loadingTask.promise;
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    return content.items.map((item) => "str" in item ? item.str : "").join(" ");
  } finally {
    await loadingTask.destroy();
  }
}

describe("AI source packet compilation", () => {
  it("builds and independently verifies one complete Gemini PDF", async () => {
    const settings = buildSemesterModel().semester;
    const progress: string[] = [];
    const bundle = await buildAiPacketBundle("gemini", settings, [await processedPdf(2)], (item) => progress.push(item.phase));
    expect(bundle.parts).toHaveLength(1);
    expect(bundle.parts[0]).toMatchObject({ pageCount: 4, partNumber: 1, partCount: 1 });
    expect(bundle.parts[0].fileName).toMatch(/gemini-complete-ai-packet\.pdf$/);
    await verifyAiPacketPdf(bundle.parts[0].blob, 4);
    expect(progress).toContain("verifying");
    expect(progress.at(-1)).toBe("ready");
  }, 30_000);

  it("orders and visibly separates schedule evidence before syllabus evidence", async () => {
    const bundle = await buildAiPacketBundle("gemini", buildSemesterModel().semester, [await processedPdf(1), processedSchedule()]);
    expect(bundle.parts[0].pageCount).toBe(6);
    expect(bundle.totalSourcePages).toBe(2);
    expect(bundle.parts[0].sourceRanges.map((range) => range.classification)).toEqual(["schedule", "syllabus"]);
    expect(await packetPageText(bundle.parts[0].blob, 3)).toContain("CLASS SCHEDULE EVIDENCE");
    expect(await packetPageText(bundle.parts[0].blob, 5)).toContain("SYLLABUS EVIDENCE");
  }, 30_000);
  it("splits the signed-out path into verified PDFs of at most 15 pages and zips them", async () => {
    const bundle = await buildAiPacketBundle("duck", buildSemesterModel().semester, [await processedPdf(14)]);
    expect(bundle.parts.map((part) => part.pageCount)).toEqual([15, 3]);
    expect(bundle.parts.every((part) => part.pageCount <= 15)).toBe(true);
    const zipped = unzipSync(new Uint8Array(await (await generateAiPacketZip(bundle)).arrayBuffer()));
    expect(Object.keys(zipped).sort()).toEqual([
      "READ-ME-FIRST.txt",
      "fall-2026-duck-no-sign-in-packet-01-of-02.pdf",
      "fall-2026-duck-no-sign-in-packet-02-of-02.pdf",
    ]);
  }, 30_000);

  it("uses a decisive provider prompt that requests JSON without a follow-up question", () => {
    const prompt = buildProviderPrompt("gemini");
    expect(prompt).toContain("Begin now");
    expect(prompt).toContain("Do not ask");
    expect(prompt).toContain("exactly one complete JSON object");
    expect(prompt).toContain("SCHEDULE IMAGE PROCEDURE");
    expect(prompt).toContain("Never infer a time from block height or position");
    expect(prompt).toContain("dated week rather than a reusable weekly pattern");
    expect(prompt.length).toBeLessThan(6_000);
  });

  it("merges multi-packet results without duplicating matching courses or events", () => {
    const first = buildSemesterModel();
    const second = {
      ...buildSemesterModel(),
      courses: [{ ...buildSemesterModel().courses[0], id: "other-course-id" }],
      events: [{ ...buildSemesterModel().events[0], id: "other-event-id", courseId: "other-course-id" }],
      unresolved: ["Confirm a synthetic room."],
    };
    const merged = mergeAiPacketModels(first, second);
    expect(merged.courses).toHaveLength(1);
    expect(merged.events).toHaveLength(first.events.length);
    expect(merged.unresolved).toContain("Confirm a synthetic room.");
  });
});

