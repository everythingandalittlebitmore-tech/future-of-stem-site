import { stableId } from "./schema";
import type { FileClassification, ProcessedFile } from "./types";

export const MAX_SYLLABI = 5;
export const MAX_SCHEDULE_IMAGES = 10;
export const MAX_FILE_SIZE = 25 * 1024 * 1024;
export const MAX_TOTAL_SIZE = 75 * 1024 * 1024;
export const MAX_PDF_PAGES = 200;
export const MAX_EXTRACTED_TEXT_CHARACTERS = 2_000_000;
const PAGE_MARKER = "\n\n--- PAGE {page} ---\n\n";

export function pdfExtractionLimitWarning(pageCount: number, extractedCharacterCount = 0): string | undefined {
  if (pageCount > MAX_PDF_PAGES) {
    return `This PDF has ${pageCount} pages. Local extraction supports up to ${MAX_PDF_PAGES} pages per file; split the PDF into smaller files and try again.`;
  }
  if (extractedCharacterCount > MAX_EXTRACTED_TEXT_CHARACTERS) {
    return `This PDF contains more than ${MAX_EXTRACTED_TEXT_CHARACTERS.toLocaleString("en-US")} characters of extracted text. Split the PDF into smaller files and try again.`;
  }
  return undefined;
}

export interface ProcessFileOptions {
  signal?: AbortSignal;
}

export function classifyFile(file: File): FileClassification {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (["pdf", "docx", "txt"].includes(extension || "")) return "syllabus";
  if (["png", "jpg", "jpeg", "webp"].includes(extension || "")) return "schedule";
  return "other";
}

export function validateFileBatch(
  existing: ProcessedFile[],
  incoming: File[],
  incomingClassification?: FileClassification,
): string | undefined {
  const all = [...existing.map((item) => item.file), ...incoming];
  if (all.some((file) => file.size === 0)) return "Empty files cannot be processed.";
  if (all.some((file) => file.size > MAX_FILE_SIZE)) return "Each file must be 25 MB or smaller.";
  if (all.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_SIZE) {
    return "This semester packet is larger than the 75 MB browser limit.";
  }
  const syllabusCount = existing
    .filter((item) => (item.classification || classifyFile(item.file)) === "syllabus").length
    + incoming.filter((file) => (incomingClassification || classifyFile(file)) === "syllabus").length;
  const imageCount = existing
    .filter((item) => (item.classification || classifyFile(item.file)) === "schedule").length
    + incoming.filter((file) => (incomingClassification || classifyFile(file)) === "schedule").length;
  if (syllabusCount > MAX_SYLLABI) return "You can add up to five syllabus files.";
  if (imageCount > MAX_SCHEDULE_IMAGES) return "You can add up to ten schedule images.";
  return undefined;
}

export function scheduleImagesFromClipboard(
  data: Pick<DataTransfer, "items" | "files">,
  timestamp = Date.now(),
): File[] {
  const supported: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
  };
  const sources: File[] = [];
  for (let index = 0; index < data.items.length; index += 1) {
    const item = data.items[index];
    if (item.kind !== "file" || !supported[item.type]) continue;
    const file = item.getAsFile();
    if (file) sources.push(file);
  }
  if (!sources.length) {
    for (let index = 0; index < data.files.length; index += 1) {
      const file = data.files[index];
      if (supported[file.type]) sources.push(file);
    }
  }
  return sources.map((file, index) => new File(
    [file],
    `pasted-class-schedule-${timestamp}${sources.length > 1 ? `-${index + 1}` : ""}.${supported[file.type]}`,
    { type: file.type, lastModified: timestamp },
  ));
}

export async function processFile(file: File, options: ProcessFileOptions = {}): Promise<ProcessedFile> {
  const classification = classifyFile(file);
  const rejectedId = stableId(`rejected:${file.name}:${file.size}:${file.lastModified}`);
  const rejectedBase = {
    id: rejectedId,
    file,
    fileName: file.name,
    mimeType: file.type,
    size: file.size,
    classification,
  };
  if (file.size === 0) {
    return { ...rejectedBase, status: "failed", warning: "Empty files cannot be processed.", extractedText: "" };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { ...rejectedBase, status: "failed", warning: "Each file must be 25 MB or smaller.", extractedText: "" };
  }

  try {
    throwIfAborted(options.signal);
    const sourceBuffer = await abortable(file.arrayBuffer(), options.signal);
    throwIfAborted(options.signal);
    const id = await hashArrayBuffer(sourceBuffer, options.signal);
    const base = { ...rejectedBase, id };
    const extension = file.name.split(".").pop()?.toLowerCase();

    if (extension === "pdf") {
      const pdfjs = await abortable(import("pdfjs-dist"), options.signal);
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(sourceBuffer) });
      const abortHandler = () => {
        void loadingTask.destroy();
      };
      options.signal?.addEventListener("abort", abortHandler, { once: true });
      try {
        const pdf = await abortable(loadingTask.promise, options.signal);
        const pageCount = pdf.numPages;
        const pageLimitWarning = pdfExtractionLimitWarning(pageCount);
        if (pageLimitWarning) {
          return { ...base, pageCount, status: "failed", warning: pageLimitWarning, extractedText: "" };
        }
        const pages: string[] = [];
        let extractedCharacterCount = 0;
        for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
          throwIfAborted(options.signal);
          const page = await abortable(pdf.getPage(pageNumber), options.signal);
          try {
            const content = await abortable(page.getTextContent(), options.signal);
            throwIfAborted(options.signal);
            const text = content.items
              .map((item) => "str" in item ? item.str : "")
              .join(" ")
              .replace(/\s+/g, " ")
              .trim();
            const pageText = PAGE_MARKER.replace("{page}", String(pageNumber)) + text;
            extractedCharacterCount += pageText.length;
            const textLimitWarning = pdfExtractionLimitWarning(pageCount, extractedCharacterCount);
            if (textLimitWarning) {
              return { ...base, pageCount, status: "failed", warning: textLimitWarning, extractedText: "" };
            }
            pages.push(pageText);
          } finally {
            page.cleanup();
          }
        }
        const extractedText = pages.join("");
        const average = extractedText.replace(/--- PAGE \d+ ---/g, "").trim().length
          / Math.max(pageCount, 1);
        return {
          ...base,
          pageCount,
          status: average < 40 ? "visual-required" : "text-extracted",
          warning: average < 40
            ? "This PDF appears scanned or image-only. Attach the original PDF to your outside AI."
            : undefined,
          extractedText: average < 40 ? "" : extractedText,
        };
      } finally {
        options.signal?.removeEventListener("abort", abortHandler);
        try {
          await loadingTask.destroy();
        } catch {
          // The abort path may already have destroyed the loading task.
        }
      }
    }

    if (extension === "docx") {
      const mammoth = await abortable(import("mammoth"), options.signal);
      throwIfAborted(options.signal);
      const result = await abortable(mammoth.extractRawText({ arrayBuffer: sourceBuffer }), options.signal);
      throwIfAborted(options.signal);
      const text = result.value.trim();
      return {
        ...base,
        status: text ? "text-extracted" : "visual-required",
        warning: result.messages[0]?.message
          || (text ? undefined : "No readable DOCX text was found. Attach the original document to your outside AI."),
        extractedText: result.value,
      };
    }

    if (extension === "txt") {
      throwIfAborted(options.signal);
      return {
        ...base,
        pageCount: 1,
        status: "text-extracted",
        extractedText: new TextDecoder().decode(sourceBuffer),
      };
    }

    if (["png", "jpg", "jpeg", "webp"].includes(extension || "")) {
      return {
        ...base,
        pageCount: 1,
        status: "visual-required",
        warning: "Attach this image to your outside AI for visual analysis.",
        extractedText: "",
      };
    }

    return {
      ...base,
      status: "failed",
      warning: "Unsupported file type. Use PDF, DOCX, TXT, PNG, JPG, or WEBP.",
      extractedText: "",
    };
  } catch (error) {
    return {
      ...rejectedBase,
      status: "failed",
      warning: isAbortError(error)
        ? "Processing was canceled."
        : "This file could not be processed locally. Attach the original file to your outside AI.",
      extractedText: "",
    };
  }
}

async function hashArrayBuffer(buffer: ArrayBuffer, signal?: AbortSignal): Promise<string> {
  const digest = await abortable(crypto.subtle.digest("SHA-256", buffer), signal);
  const hash = Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return stableId(`sha256:${hash}`);
}

async function abortable<T>(operation: PromiseLike<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return Promise.resolve(operation);
  throwIfAborted(signal);

  let abortHandler: (() => void) | undefined;
  const aborted = new Promise<never>((_, reject) => {
    abortHandler = () => reject(createAbortError());
    signal.addEventListener("abort", abortHandler, { once: true });
  });
  try {
    return await Promise.race([Promise.resolve(operation), aborted]);
  } finally {
    if (abortHandler) signal.removeEventListener("abort", abortHandler);
  }
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw createAbortError();
}

function createAbortError(): Error {
  if (typeof DOMException !== "undefined") {
    return new DOMException("Processing was canceled.", "AbortError");
  }
  const error = new Error("Processing was canceled.");
  error.name = "AbortError";
  return error;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}
