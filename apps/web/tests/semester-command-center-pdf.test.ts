import { describe, expect, it } from "vitest";
import { generatePacketPdf } from "@/lib/semester-command-center/pdf";
import { verificationItems } from "@/lib/semester-command-center/packet-view-model";
import { refreshIssues } from "@/lib/semester-command-center/review";
import { buildSemesterModel } from "./fixtures/semester-command-center/model";

describe("Semester reference packet PDF", () => {
  it("renders multiple pages with course, deadline, exam, policy, and unresolved text", async () => {
    const base = buildSemesterModel();
    const model = refreshIssues({ ...base, unresolved: ["Confirm the final presentation room."], courses: [{ ...base.courses[0], policies: Array.from({ length: 18 }, (_, index) => `Policy ${index + 1}: verify this synthetic requirement before relying on it.`) }] });
    const blob = await generatePacketPdf(model);
    expect(verificationItems(model)).toHaveLength(1);
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) });
    const document = await loadingTask.promise;
    expect(document.numPages).toBeGreaterThanOrEqual(3);
    const pages: string[] = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => "str" in item ? item.str : "").join(" "));
    }
    const text = pages.join(" ");
    expect(text).toContain("Introduction to Computing");
    expect(text).toContain("Assignment, paths; and \\ escaping");
    expect(text).toContain("Final exam");
    expect(text).toContain("Confirm the final presentation room");
    expect(text.match(/Confirm the final presentation room/g)).toHaveLength(1);
    await loadingTask.destroy();
  }, 20_000);
});
