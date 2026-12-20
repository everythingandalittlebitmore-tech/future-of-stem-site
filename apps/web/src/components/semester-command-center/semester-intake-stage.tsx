"use client";

import { useState, type ClipboardEvent, type ReactNode } from "react";
import { BookOpenCheck, CalendarRange, ClipboardPaste, FileText, ShieldCheck, Trash2, UploadCloud } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { scheduleImagesFromClipboard } from "@/lib/semester-command-center/extraction";
import { SCHOOL_PRESETS } from "@/lib/semester-command-center/presets";
import type { FileClassification, ProcessedFile, SemesterSettings } from "@/lib/semester-command-center/types";

interface IntakeProps {
  settings: SemesterSettings;
  files: ProcessedFile[];
  error?: string;
  onSetting: <K extends keyof SemesterSettings>(key: K, value: SemesterSettings[K]) => void;
  onPreset: (id: string) => void;
  onAdd: (files: File[], classification: FileClassification) => Promise<void>;
  onRemove: (id: string) => void;
  onContinue: () => void;
}

export function SemesterIntakeStage({ settings, files, error, onSetting, onPreset, onAdd, onRemove, onContinue }: IntakeProps) {
  const schedules = files.filter((file) => file.classification === "schedule");
  const syllabi = files.filter((file) => file.classification === "syllabus");
  const settingsError = Boolean(error?.startsWith("Confirm the school, semester"));
  return (
    <section className="space-y-5" aria-labelledby="intake-heading">
      <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <Card className="order-2 border-2 border-fos-ink/15 shadow-none lg:order-none">
          <CardHeader><div className="flex items-start justify-between gap-3"><div><CardTitle id="intake-heading">Your semester</CardTitle><CardDescription className="mt-2">Official school presets fill the current upcoming term. Every field remains editable.</CardDescription></div><Badge variant="secondary">Editable preset</Badge></div></CardHeader>
          <CardContent className="space-y-4">
            <Field label="School preset"><select name="school-preset" autoComplete="off" value={settings.schoolId || "clemson"} onChange={(event) => onPreset(event.target.value)} className="min-h-11 rounded-md border border-input bg-background px-3 py-2 text-base">{SCHOOL_PRESETS.map((preset) => <option key={preset.id} value={preset.id}>{preset.name}</option>)}</select></Field>
            <Field label="School"><Input id="semester-school" name="school" autoComplete="off" aria-invalid={settingsError || undefined} aria-describedby={settingsError ? "stage-error" : undefined} className="min-h-11" value={settings.school} onChange={(event) => onSetting("school", event.target.value)} /></Field>
            <Field label="Semester"><Input name="semester" autoComplete="off" aria-invalid={settingsError || undefined} aria-describedby={settingsError ? "stage-error" : undefined} className="min-h-11" value={settings.termName} onChange={(event) => onSetting("termName", event.target.value)} /></Field>
            <div className="grid gap-3 sm:grid-cols-2"><Field label="Classes begin"><Input name="classes-begin" autoComplete="off" aria-invalid={settingsError || undefined} aria-describedby={settingsError ? "stage-error" : undefined} className="min-h-11" type="date" value={settings.startDate} onChange={(event) => onSetting("startDate", event.target.value)} /></Field><Field label="Classes end"><Input name="classes-end" autoComplete="off" className="min-h-11" type="date" value={settings.classesEndDate || settings.endDate} onChange={(event) => onSetting("classesEndDate", event.target.value)} /></Field><Field label="Finals begin"><Input name="finals-begin" autoComplete="off" className="min-h-11" type="date" value={settings.finalsStartDate || ""} onChange={(event) => onSetting("finalsStartDate", event.target.value)} /></Field><Field label="Semester ends"><Input name="semester-end" autoComplete="off" aria-invalid={settingsError || undefined} aria-describedby={settingsError ? "stage-error" : undefined} className="min-h-11" type="date" value={settings.endDate} onChange={(event) => onSetting("endDate", event.target.value)} /></Field></div>
            <Field label="Time zone"><Input name="time-zone" autoComplete="off" className="min-h-11" value={settings.timeZone} onChange={(event) => onSetting("timeZone", event.target.value)} /></Field>
            {settings.presetSourceUrl ? <a className="inline-flex items-center gap-2 text-xs font-bold text-fos-primary underline" href={settings.presetSourceUrl} target="_blank" rel="noreferrer"><BookOpenCheck className="h-4 w-4" />Official calendar source - verified {settings.presetVerifiedAt}</a> : null}
            <Alert className="bg-fos-mint/20"><ShieldCheck className="h-4 w-4" /><AlertTitle>Local by design</AlertTitle><AlertDescription>Original files and extracted text stay in browser memory and disappear on refresh.</AlertDescription></Alert>
          </CardContent>
        </Card>

        <div className="order-1 space-y-4 lg:order-none">
          <UploadCard
            number="1"
            title="Add your class schedule first"
            description="Upload or paste a screenshot that shows your actual courses, sections, weekday/date headers, times, and locations. Weekly grids, dated calendar views, and course-list screenshots are supported."
            icon={CalendarRange}
            accept=".png,.jpg,.jpeg,.webp,.pdf"
            multiple
            allowPaste
            count={schedules.length}
            button="Choose schedule screenshots"
            onFiles={(next) => onAdd(next, "schedule")}
          />
          <UploadCard number="2" title="Add up to five syllabi" description="Syllabi provide deadlines, instructors, grading, policies, and course-specific exceptions. They are placed in a separate packet section after the schedule." icon={FileText} accept=".pdf,.docx,.txt" multiple count={syllabi.length} button="Choose syllabus files" onFiles={(next) => onAdd(next, "syllabus")} />
          {files.length ? <div className="space-y-2">{files.map((file) => <article key={file.id} className="flex items-start justify-between gap-3 border-2 border-fos-ink/10 bg-white p-3"><div className="min-w-0"><p className="truncate font-bold">{file.fileName}</p><p className="mt-1 text-xs text-muted-foreground">{file.classification === "schedule" ? "Class schedule" : "Syllabus"} / {file.pageCount || "?"} page{file.pageCount === 1 ? "" : "s"} / {statusLabel(file.status)}</p>{file.warning ? <p className="mt-1 text-xs text-fos-red">{file.warning}</p> : null}</div><Button size="sm" className="min-h-11 min-w-11" variant="ghost" onClick={() => onRemove(file.id)} aria-label={`Remove ${file.fileName}`}><Trash2 className="h-4 w-4" aria-hidden="true" /></Button></article>)}</div> : <div className="border-2 border-dashed p-6 text-center text-sm text-muted-foreground">No files selected yet.</div>}
        </div>
      </div>
      <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 flex flex-col gap-3 border-2 border-fos-ink bg-white p-3 shadow-[5px_5px_0_rgba(22,33,31,0.18)] sm:flex-row sm:items-center sm:justify-between"><p className="text-sm"><strong>{schedules.length}</strong> schedule file{schedules.length === 1 ? "" : "s"} / <strong>{syllabi.length}</strong> syllab{syllabi.length === 1 ? "us" : "i"}</p><Button size="lg" className="w-full sm:w-auto" onClick={onContinue} disabled={files.some((file) => file.status === "extracting")}><UploadCloud className="h-4 w-4" />Create AI packet</Button></div>
    </section>
  );
}

function UploadCard({ number, title, description, icon: Icon, accept, multiple, allowPaste, count, button, onFiles }: { number: string; title: string; description: string; icon: typeof FileText; accept: string; multiple?: boolean; allowPaste?: boolean; count: number; button: string; onFiles: (files: File[]) => Promise<void> }) {
  const [pasteMessage, setPasteMessage] = useState("");
  async function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    const images = scheduleImagesFromClipboard(event.clipboardData);
    if (!images.length) {
      setPasteMessage("No PNG, JPG, or WEBP image was found on the clipboard.");
      return;
    }
    event.preventDefault();
    setPasteMessage(`Adding ${images.length} pasted schedule screenshot${images.length === 1 ? "" : "s"}...`);
    await onFiles(images);
    setPasteMessage(`${images.length} pasted schedule screenshot${images.length === 1 ? "" : "s"} added locally.`);
  }
  return <Card className="border-2 border-fos-ink/15 shadow-none"><CardHeader><div className="flex gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-fos-primary font-mono text-sm font-bold text-white">{number}</span><div><CardTitle className="flex items-center gap-2 text-xl"><Icon className="h-5 w-5 text-fos-primary" />{title}</CardTitle><CardDescription className="mt-2 line-clamp-2 sm:line-clamp-none">{description}</CardDescription></div></div></CardHeader><CardContent className="space-y-3"><label className="flex min-h-20 cursor-pointer flex-col items-center justify-center border-2 border-dashed bg-fos-cream/50 p-4 text-center hover:bg-fos-mint/20 sm:min-h-24"><UploadCloud className="h-6 w-6 text-fos-primary" /><span className="mt-2 font-extrabold">{button}</span><span className="mt-1 text-xs text-muted-foreground">{count} selected</span><input name={`semester-upload-${number}`} type="file" className="sr-only" accept={accept} multiple={multiple} onChange={(event) => { const next = Array.from(event.currentTarget.files || []); event.currentTarget.value = ""; if (next.length) void onFiles(next); }} /></label>{allowPaste ? <div tabIndex={0} role="group" aria-label="Paste class schedule screenshot" onPaste={(event) => void handlePaste(event)} className="flex min-h-16 items-center gap-3 border-2 border-fos-primary/25 bg-fos-mint/10 p-3 outline-none focus-visible:ring-2 focus-visible:ring-fos-primary focus-visible:ring-offset-2"><ClipboardPaste className="h-5 w-5 shrink-0 text-fos-primary" /><div><p className="text-sm font-extrabold">Or paste a schedule screenshot here</p><p className="text-xs leading-5 text-muted-foreground">Focus this box, then press Ctrl+V (or Command+V). The image becomes a local schedule file and is included in the AI packet.</p>{pasteMessage ? <p className="mt-1 text-xs font-bold text-fos-primary" aria-live="polite">{pasteMessage}</p> : null}</div></div> : null}</CardContent></Card>;
}

function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="grid gap-1.5 text-sm font-bold"><span>{label}</span>{children}</label>; }
function statusLabel(value: string): string { return value.replace(/-/g, " "); }