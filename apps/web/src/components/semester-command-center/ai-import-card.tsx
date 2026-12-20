"use client";

import { useRef } from "react";
import { AlertTriangle, ArrowDown, ArrowRight, ClipboardCopy, Search, UploadCloud } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { buildProviderPrompt, buildRepairPrompt } from "@/lib/semester-command-center/ai-packet";
import { validateAiImportFile } from "@/lib/semester-command-center/schema";
import type { AiHandoffMode } from "@/lib/semester-command-center/types";

interface AiImportCardProps {
  value: string;
  mode: AiHandoffMode;
  partCount: number;
  importedPartCount: number;
  onChange: (value: string) => void;
  onImport: () => void;
  onFileError: (message: string) => void;
  error?: string;
  resultMessage?: string;
}

export function AiImportCard({ value, mode, partCount, importedPartCount, onChange, onImport, onFileError, error, resultMessage }: AiImportCardProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const actionRef = useRef<HTMLDivElement>(null);
  const currentPart = Math.min(importedPartCount + 1, partCount);
  const isBatch = mode === "duck" && partCount > 1;

  function moveToAction() {
    window.requestAnimationFrame(() => {
      const textarea = textareaRef.current;
      if (textarea) {
        textarea.selectionStart = textarea.value.length;
        textarea.selectionEnd = textarea.value.length;
        textarea.scrollTop = textarea.scrollHeight;
      }
      actionRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    });
  }

  function acceptText(text: string) {
    onChange(text);
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
      moveToAction();
    });
  }

  async function acceptFile(file: File) {
    const fileError = validateAiImportFile(file);
    if (fileError) {
      onFileError(fileError);
      moveToAction();
      return;
    }
    try {
      acceptText(await file.text());
    } catch {
      onFileError("This file could not be read. Choose a JSON or plain-text response file.");
      moveToAction();
    }
  }

  return (
    <Card id="ai-import-result" className="border-2 border-fos-ink/15 shadow-none" onDrop={(event) => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (file) void acceptFile(file); }} onDragOver={(event) => event.preventDefault()}>
      <CardHeader><CardTitle>2. Bring the JSON result back</CardTitle><CardDescription>{isBatch ? `Import packet ${currentPart} of ${partCount}. Completed packet results remain in memory and merge after the last packet.` : "Paste the complete response or drop a JSON file. The importer safely handles fences and leading explanation."}</CardDescription></CardHeader>
      <CardContent className="space-y-4">
        {isBatch ? <div className="grid grid-cols-3 gap-2 border-2 border-fos-primary/20 bg-fos-mint/10 p-3 text-center text-xs font-bold"><div><span className="block text-xl text-fos-primary tabular-nums">{importedPartCount}</span>Imported</div><div><span className="block text-xl text-fos-primary tabular-nums">{currentPart}</span>Current</div><div><span className="block text-xl text-fos-primary tabular-nums">{partCount}</span>Total</div></div> : null}
        <label className="grid gap-2 text-sm font-bold" htmlFor="ai-json-response">
          Complete AI JSON response
          <Textarea id="ai-json-response" name="ai-json-response" autoComplete="off" spellCheck={false} ref={textareaRef} value={value} onChange={(event) => onChange(event.target.value)} onPaste={() => window.setTimeout(moveToAction, 0)} placeholder="Paste the complete AI JSON response here…" className="min-h-[300px] font-mono text-xs" />
        </label>
        <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 border-2 border-dashed text-sm font-bold hover:bg-fos-mint/20 focus-within:ring-2 focus-within:ring-fos-primary"><UploadCloud className="h-4 w-4" aria-hidden="true" />Choose JSON File<input type="file" accept=".json,application/json,.txt,text/plain" className="sr-only" onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; if (file) void acceptFile(file); }} /></label>
        <div ref={actionRef} className="scroll-mt-24 space-y-3">
          <Button size="lg" className="w-full" disabled={!value.trim()} onClick={onImport}><Search className="h-4 w-4" aria-hidden="true" />{isBatch && currentPart < partCount ? `Import Packet ${currentPart}` : "Import & Review"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
          {error ? <Alert variant="destructive" className="border-2" role="alert"><AlertTriangle className="h-4 w-4" aria-hidden="true" /><AlertTitle>JSON needs attention</AlertTitle><AlertDescription>{error}<Button type="button" variant="outline" size="sm" className="mt-3 min-h-11" onClick={() => void navigator.clipboard.writeText(buildRepairPrompt())}><ClipboardCopy className="h-4 w-4" aria-hidden="true" />Copy Compact Repair Prompt</Button></AlertDescription></Alert> : null}
          {resultMessage ? <Alert className="border-2 border-fos-primary/30 bg-fos-mint/10" role="status"><AlertTitle>Import status</AlertTitle><AlertDescription>{resultMessage}</AlertDescription></Alert> : null}
        </div>
        <Button type="button" variant="ghost" className="min-h-11 w-full" onClick={moveToAction}><ArrowDown className="h-4 w-4" aria-hidden="true" />Jump to Import Action</Button>
        <details className="border p-3 text-sm"><summary className="min-h-11 cursor-pointer py-2 font-bold focus-visible:ring-2 focus-visible:ring-fos-primary">Advanced: inspect the exact prompt</summary><p className="mt-3 whitespace-pre-wrap break-words text-xs leading-5">{buildProviderPrompt(mode, currentPart, partCount)}</p></details>
      </CardContent>
    </Card>
  );
}
