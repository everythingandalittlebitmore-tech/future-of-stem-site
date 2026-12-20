"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ExternalLink, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { ProcessedFile, SourceReference } from "@/lib/semester-command-center/types";

export function SourceEvidenceDialog({ references, files }: { references: SourceReference[]; files: ProcessedFile[] }) {
  if (!references.length) return null;
  return <div className="flex flex-wrap gap-1" aria-label={`${references.length} source citation${references.length === 1 ? "" : "s"}`}>{references.map((reference, index) => <EvidenceDialog key={`${reference.sourceId || ""}-${reference.fileName}-${reference.page || ""}-${index}`} reference={reference} files={files} label={references.length === 1 ? "View Source" : `View Source ${index + 1} of ${references.length}`} />)}</div>;
}

function EvidenceDialog({
  reference,
  files,
  label,
}: {
  reference: SourceReference;
  files: ProcessedFile[];
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [zoom, setZoom] = useState(1);
  const source = reference ? files.find((file) => file.id === reference.sourceId || file.fileName === reference.fileName) : undefined;

  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  function changeOpen(nextOpen: boolean) {
    setOpen(nextOpen);
    setZoom(1);
    if (nextOpen && source && !url) setUrl(URL.createObjectURL(source.file));
    if (!nextOpen) setUrl("");
  }

  const isImage = source?.mimeType.startsWith("image/");
  const isPdf = source?.mimeType === "application/pdf";
  const context = source && !isImage && !isPdf ? evidenceContext(source.extractedText, reference.snippet) : "";

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild><Button type="button" size="sm" variant="ghost" className="min-h-11"><ExternalLink className="h-4 w-4" aria-hidden="true" />{label}</Button></DialogTrigger>
      <DialogContent className="max-h-[90dvh] max-w-5xl overflow-y-auto overscroll-contain">
        <DialogHeader>
          <DialogTitle className="break-words">{reference.fileName}{reference.page ? ` - page ${reference.page}` : ""}</DialogTitle>
          <DialogDescription>Compare the extracted value with the original source before approval. Original files stay in this browser session only.</DialogDescription>
        </DialogHeader>
        {reference.snippet ? <blockquote className="break-words border-l-4 border-fos-primary bg-fos-mint/10 p-4 text-sm leading-6"><strong>Supporting excerpt</strong><mark className="mt-2 block bg-fos-gold/35 px-1 text-fos-ink">{reference.snippet}</mark></blockquote> : null}
        {!source ? <div className="border-2 border-dashed p-8 text-center text-sm text-muted-foreground"><p>The original file is no longer in memory. Structured source text was intentionally not stored.</p><p className="mt-2 font-bold text-fos-ink">Return to the file stage and reattach the schedule or syllabus to verify this citation.</p></div> : null}
        {source && isImage && url ? (
          <div className="space-y-2">
            <ZoomControls zoom={zoom} onZoom={setZoom} />
            <div className="max-h-[62vh] overflow-auto border-2 bg-muted/20 p-2">
              <div style={{ width: `${zoom * 100}%` }} className="mx-auto min-w-full">
                <Image src={url} alt={`Original schedule source: ${reference.fileName}`} width={1600} height={1200} unoptimized className="h-auto w-full max-w-none" />
              </div>
            </div>
          </div>
        ) : null}
        {source && isPdf ? <SourcePdfPreview file={source.file} pageNumber={reference.page || 1} /> : null}
        {source && !isImage && !isPdf ? <div className="max-h-[52vh] overflow-auto border-2 bg-muted/20 p-4"><p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Local text around the citation</p><pre className="whitespace-pre-wrap break-words font-sans text-sm leading-6">{context || "No readable text was extracted. Reopen the original file locally."}</pre></div> : null}
      </DialogContent>
    </Dialog>
  );
}

function ZoomControls({ zoom, onZoom }: { zoom: number; onZoom: (value: number) => void }) {
  return <div className="flex flex-wrap items-center justify-end gap-2"><Button type="button" size="sm" variant="outline" className="min-h-11 min-w-11" disabled={zoom <= 0.75} onClick={() => onZoom(Math.max(0.75, zoom - 0.25))} aria-label="Zoom source out"><ZoomOut className="h-4 w-4" aria-hidden="true" /></Button><span className="min-w-16 text-center font-mono text-xs tabular-nums">{Math.round(zoom * 100)}%</span><Button type="button" size="sm" variant="outline" className="min-h-11 min-w-11" disabled={zoom >= 2.5} onClick={() => onZoom(Math.min(2.5, zoom + 0.25))} aria-label="Zoom source in"><ZoomIn className="h-4 w-4" aria-hidden="true" /></Button><Button type="button" size="sm" variant="ghost" className="min-h-11" onClick={() => onZoom(1)}><RotateCcw className="h-4 w-4" aria-hidden="true" />Reset</Button></div>;
}

function SourcePdfPreview({ file, pageNumber }: { file: File; pageNumber: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let loadingTask: ReturnType<typeof import("pdfjs-dist/legacy/build/pdf.mjs")["getDocument"]> | undefined;
    let renderTask: { cancel: () => void; promise: Promise<unknown> } | undefined;

    async function render() {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
      loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
      const loaded = await loadingTask.promise;
      if (cancelled) return;
      setPageCount(loaded.numPages);
      const targetPage = Math.min(Math.max(1, pageNumber), loaded.numPages);
      const page = await loaded.getPage(targetPage);
      const viewport = page.getViewport({ scale: 1.05 * zoom });
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (!canvas || !context || cancelled) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(viewport.width * ratio);
      canvas.height = Math.floor(viewport.height * ratio);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      renderTask = page.render({ canvas, canvasContext: context, viewport });
      await renderTask.promise;
      if (!cancelled) setError("");
    }

    void render().catch((caught) => {
      if (!cancelled && caught instanceof Error && caught.name !== "RenderingCancelledException") setError("The private PDF page could not be rendered in this browser.");
    });
    return () => {
      cancelled = true;
      renderTask?.cancel();
      void loadingTask?.destroy();
    };
  }, [file, pageNumber, zoom]);

  return <div className="space-y-2"><ZoomControls zoom={zoom} onZoom={setZoom} /><p className="text-xs text-muted-foreground">Showing source page {Math.min(pageNumber, pageCount || pageNumber)} of {pageCount || "…"}. The PDF never leaves this browser.</p>{error ? <p className="border-2 border-fos-red/30 bg-fos-red/5 p-4 text-sm font-bold text-fos-red">{error}</p> : null}<div className="max-h-[62vh] overflow-auto border-2 bg-muted/20 p-2"><canvas ref={canvasRef} className="mx-auto max-w-none bg-white shadow-[0_8px_24px_rgba(22,33,31,0.14)]" aria-label={`Source PDF page ${pageNumber}`} /></div></div>;
}

function evidenceContext(text: string, snippet?: string): string {
  if (!text) return "";
  if (!snippet) return text.slice(0, 4_000);
  const normalizedText = text.toLowerCase();
  const needle = snippet.trim().toLowerCase().slice(0, 120);
  const index = normalizedText.indexOf(needle);
  if (index < 0) return text.slice(0, 4_000);
  const start = Math.max(0, index - 900);
  const end = Math.min(text.length, index + snippet.length + 900);
  return `${start > 0 ? "…\n" : ""}${text.slice(start, end)}${end < text.length ? "\n…" : ""}`;
}
