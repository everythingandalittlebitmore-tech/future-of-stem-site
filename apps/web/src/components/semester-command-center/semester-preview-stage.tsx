"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, BookOpenCheck, CalendarDays, CheckCircle2, Download, ExternalLink, FileJson, LoaderCircle, Trash2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildCalendarRecords } from "@/lib/semester-command-center/calendar-records";
import { exportWarnings } from "@/lib/semester-command-center/review";
import type { CalendarExportPreferences, GoogleCalendarSyncResult, SemesterCommandCenterBackupV1 } from "@/lib/semester-command-center/types";
import { PacketPreview } from "./packet-preview";

const CalendarPreview = dynamic(() => import("./calendar-preview").then((module) => module.CalendarPreview), {
  ssr: false,
  loading: () => <p className="border-2 border-dashed p-6 text-sm text-muted-foreground" role="status">Loading calendar preview{"\u2026"}</p>,
});

interface PreviewProps {
  model: SemesterCommandCenterBackupV1;
  onPreferences: (preferences: CalendarExportPreferences) => void;
  onDownloadAll: () => Promise<void>;
  onDownloadPdf: () => Promise<void>;
  onDownloadIcs: () => void;
  onDownloadJson: () => void;
  onBack: () => void;
  onClear: () => void;
}

export function SemesterPreviewStage({ model, onPreferences, onDownloadAll, onDownloadPdf, onDownloadIcs, onDownloadJson, onBack, onClear }: PreviewProps) {
  const [showReminders, setShowReminders] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const [syncResult, setSyncResult] = useState<GoogleCalendarSyncResult>();
  const [syncError, setSyncError] = useState("");
  const [downloadTask, setDownloadTask] = useState<"pdf" | "semester">();
  const records = buildCalendarRecords(model, true);
  const warnings = exportWarnings(model);
  const eventCount = records.filter((record) => record.kind === "event").length;
  const classCount = records.filter((record) => record.kind === "meeting").length;
  const googleConfigured = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID);

  async function addToGoogle() {
    setSyncing(true);
    setSyncError("");
    setSyncResult(undefined);
    try {
      const { syncGoogleCalendar } = await import("@/lib/semester-command-center/google-calendar");
      setSyncResult(await syncGoogleCalendar(model, setSyncMessage));
      setSyncMessage("Semester calendar is ready in Google Calendar.");
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Google Calendar could not be updated.");
    } finally {
      setSyncing(false);
    }
  }
  async function runDownload(task: "pdf" | "semester", action: () => Promise<void>) {
    if (downloadTask) return;
    setDownloadTask(task);
    try {
      await action();
    } finally {
      setDownloadTask(undefined);
    }
  }

  return (

    <section className="space-y-5" aria-labelledby="preview-heading">
      <div className="sticky top-20 z-30 flex flex-col gap-3 border-2 border-fos-primary bg-white p-3 shadow-[5px_5px_0_rgba(0,107,99,0.18)] lg:flex-row lg:items-center lg:justify-between">
        <div><h2 id="preview-heading" className="text-xl font-extrabold text-balance">Your semester is ready</h2><p className="text-sm text-muted-foreground">{classCount} recurring class patterns / {eventCount} included deadlines</p></div>
        <div className="grid w-full gap-2 sm:flex sm:w-auto sm:flex-wrap">
          {googleConfigured ? <Button size="lg" className="w-full sm:w-auto" onClick={() => void addToGoogle()} disabled={syncing || !records.length}>{syncing ? <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <CalendarDays className="h-4 w-4" aria-hidden="true" />}Add to Google Calendar</Button> : <Button size="lg" className="w-full sm:w-auto" onClick={onDownloadIcs} disabled={!records.length}><CalendarDays className="h-4 w-4" aria-hidden="true" />Download Calendar (ICS)</Button>}
          <Button size="lg" variant="outline" onClick={() => void runDownload("semester", onDownloadAll)} disabled={Boolean(downloadTask)}>{downloadTask === "semester" ? <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}{downloadTask === "semester" ? "Building semester\u2026" : "Download semester ZIP"}</Button>
        </div>
      </div>

      {!googleConfigured ? <Alert className="border-2 border-fos-gold/50 bg-fos-gold/10"><CalendarDays className="h-4 w-4" aria-hidden="true" /><AlertTitle>Download a calendar file for Google Calendar</AlertTitle><AlertDescription>Download the ICS file, then import it in Google Calendar Settings. Direct Google access appears only when a tested OAuth client is available.</AlertDescription></Alert> : null}
      {warnings.length ? <Alert className="border-2 border-fos-gold/50 bg-fos-gold/10"><AlertTitle>Calendar export notes</AlertTitle><AlertDescription><ul className="list-disc space-y-1 pl-5">{warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul></AlertDescription></Alert> : null}
      {syncMessage && syncing ? <Alert className="border-2 border-fos-primary/30 bg-fos-mint/10" role="status"><LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /><AlertTitle>Google Calendar</AlertTitle><AlertDescription>{syncMessage}</AlertDescription></Alert> : null}
      {syncError ? <Alert variant="destructive" className="border-2" role="alert"><AlertTitle>Direct Google Calendar export is unavailable</AlertTitle><AlertDescription>{syncError}<Button type="button" variant="outline" size="sm" className="mt-3 min-h-11" onClick={onDownloadIcs}><Download className="h-4 w-4" aria-hidden="true" />Download ICS file</Button></AlertDescription></Alert> : null}
      {syncResult ? <Alert className="border-2 border-fos-primary bg-fos-mint/15" role="status"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /><AlertTitle>{syncResult.failed.length ? "Google Calendar finished with warnings" : "Added to Google Calendar"}</AlertTitle><AlertDescription>{syncResult.created} created, {syncResult.updated} updated, {syncResult.removed} removed, {syncResult.skipped} skipped, {syncResult.failed.length} failed.<Button asChild size="sm" className="mt-3 min-h-11"><a href={syncResult.calendarUrl} target="_blank" rel="noreferrer">Open Google Calendar<ExternalLink className="h-4 w-4" aria-hidden="true" /></a></Button></AlertDescription></Alert> : null}

      <div className="flex justify-end"><label className="flex min-h-11 items-center gap-3 border-2 bg-white px-4 text-sm font-bold"><input name="calendar-show-reminders" type="checkbox" checked={showReminders} onChange={(event) => setShowReminders(event.target.checked)} />Show preparation reminders</label></div>
      <Tabs defaultValue="calendar"><TabsList className="grid min-h-11 w-full grid-cols-2"><TabsTrigger className="text-fos-ink/80 data-[state=active]:text-fos-ink" value="calendar">Calendar</TabsTrigger><TabsTrigger className="text-fos-ink/80 data-[state=active]:text-fos-ink" value="packet">Reference Packet</TabsTrigger></TabsList><TabsContent value="calendar" className="mt-4"><CalendarPreview model={model} showReminders={showReminders} onPreferencesChange={onPreferences} /></TabsContent><TabsContent value="packet" className="mt-4 overflow-auto bg-fos-cream p-3 sm:p-6"><PacketPreview model={model} /></TabsContent></Tabs>

      <Card className="border-2 border-fos-primary bg-white shadow-none"><CardHeader><CardTitle>Download options</CardTitle><CardDescription>The ZIP contains exactly the reviewed PDF, ICS calendar, and versioned JSON backup.</CardDescription></CardHeader><CardContent className="grid gap-3 md:grid-cols-3"><Output icon={BookOpenCheck} title="Executive semester packet" action={() => runDownload("pdf", onDownloadPdf)} label="Download PDF" busy={downloadTask === "pdf"} disabled={Boolean(downloadTask)} /><Output icon={CalendarDays} title="Calendar with classes" action={onDownloadIcs} label="Download ICS" disabled={Boolean(downloadTask)} /><Output icon={FileJson} title="Structured local backup" action={onDownloadJson} label="Download JSON" disabled={Boolean(downloadTask)} /></CardContent></Card>
      <Card className="border-2 border-fos-ink/15 bg-fos-cream shadow-none"><CardHeader><CardTitle>Plan grades in a separate workspace</CardTitle><CardDescription>Grade Planner is a separate local preview for one straightforward points-based course. Nothing from Semester Command Center transfers or syncs automatically.</CardDescription></CardHeader><CardContent><Button asChild variant="outline" className="min-h-11"><Link href="/tools/grade-planner">Open Grade Planner<ExternalLink className="h-4 w-4" aria-hidden="true" /></Link></Button></CardContent></Card>
      <Card className="border-2 border-fos-ink/15 shadow-none"><CardHeader><CardTitle>Import the ICS file into Google Calendar</CardTitle></CardHeader><CardContent className="text-sm leading-6"><ol className="list-decimal space-y-1 pl-5"><li>Open Google Calendar on a computer.</li><li>Open Settings, then Import &amp; export.</li><li>Select the downloaded ICS file and a separate semester calendar.</li></ol><p className="mt-3 text-muted-foreground">An ICS download does not add itself automatically. Direct Add to Google Calendar appears only when a tested Google OAuth client is available.</p></CardContent></Card>

      <div className="flex flex-wrap justify-between gap-2 border-t-2 pt-4"><Button className="min-h-11" variant="outline" onClick={onBack}><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to review</Button><AlertDialog><AlertDialogTrigger asChild><Button className="min-h-11 bg-fos-red text-white hover:bg-fos-red/90"><Trash2 className="h-4 w-4" aria-hidden="true" />Clear semester data</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Clear all Semester Command Center data?</AlertDialogTitle><AlertDialogDescription>This removes the structured semester draft and preferences stored in this browser. This cannot be undone.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-fos-red text-white hover:bg-fos-red/90" onClick={onClear}>Clear data</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div>
    </section>
  );
}

function Output({ icon: Icon, title, action, label, busy = false, disabled = false }: { icon: typeof Download; title: string; action: () => void | Promise<void>; label: string; busy?: boolean; disabled?: boolean }) {
  return <div className="border-2 border-fos-ink/10 p-4"><Icon className="h-5 w-5 text-fos-primary" aria-hidden="true" /><p className="mt-3 font-extrabold">{title}</p><Button variant="outline" className="mt-4 min-h-11 w-full" onClick={() => void action()} disabled={disabled}>{busy ? <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}{busy ? "Building PDF\u2026" : label}</Button></div>;
}
