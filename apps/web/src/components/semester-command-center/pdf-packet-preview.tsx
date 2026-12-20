"use client";

import { ChevronLeft, ChevronRight, FileCheck2, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export function PdfPacketPreview({ blob, expectedPages }: { blob: Blob; expectedPages: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageCount, setPageCount] = useState(expectedPages);
  const [scale, setScale] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let loadingTask: ReturnType<typeof import("pdfjs-dist/legacy/build/pdf.mjs")["getDocument"]> | undefined;
    let renderTask: { cancel: () => void; promise: Promise<unknown> } | undefined;

    async function renderPage() {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
      loadingTask = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) });
      const document = await loadingTask.promise;
      if (cancelled) return;
      setPageCount(document.numPages);
      const page = await document.getPage(pageNumber);
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: 1.05 * scale });
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (!canvas || !context || cancelled) return;
      canvas.width = Math.floor(viewport.width * pixelRatio);
      canvas.height = Math.floor(viewport.height * pixelRatio);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      renderTask = page.render({ canvas, canvasContext: context, viewport });
      await renderTask.promise;
      if (!cancelled) setError("");
    }

    void renderPage().catch((caught) => {
      if (!cancelled && caught instanceof Error && caught.name !== "RenderingCancelledException") setError(caught.message);
    });
    return () => {
      cancelled = true;
      renderTask?.cancel();
      void loadingTask?.destroy();
    };
  }, [blob, pageNumber, scale]);

  return (
    <div className="border-2 border-fos-ink/15 bg-fos-cream">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-fos-ink/10 bg-white px-3 py-2">
        <div className="flex items-center gap-2 text-sm font-bold text-fos-primary">
          <FileCheck2 className="h-4 w-4" />
          Page count checked locally
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <Button type="button" size="sm" variant="outline" disabled={pageNumber <= 1} onClick={() => setPageNumber((value) => Math.max(1, value - 1))} aria-label="Previous PDF page"><ChevronLeft className="h-4 w-4" /></Button>
          <span className="min-w-24 text-center font-mono text-xs">Page {pageNumber} / {pageCount}</span>
          <Button type="button" size="sm" variant="outline" disabled={pageNumber >= pageCount} onClick={() => setPageNumber((value) => Math.min(pageCount, value + 1))} aria-label="Next PDF page"><ChevronRight className="h-4 w-4" /></Button>
          <Button type="button" size="sm" variant="outline" disabled={scale <= 0.7} onClick={() => setScale((value) => Math.max(0.7, value - 0.15))} aria-label="Zoom PDF out"><ZoomOut className="h-4 w-4" /></Button>
          <Button type="button" size="sm" variant="outline" disabled={scale >= 1.45} onClick={() => setScale((value) => Math.min(1.45, value + 0.15))} aria-label="Zoom PDF in"><ZoomIn className="h-4 w-4" /></Button>
        </div>
      </div>
      {error ? <p className="p-6 text-sm font-bold text-fos-red">Preview could not render: {error}</p> : null}
      <div className="max-h-[620px] overflow-auto p-3 sm:p-5">
        <canvas ref={canvasRef} className="mx-auto max-w-full bg-white shadow-[0_8px_24px_rgba(22,33,31,0.14)]" aria-label={`PDF preview page ${pageNumber} of ${pageCount}`} />
      </div>
    </div>
  );
}
