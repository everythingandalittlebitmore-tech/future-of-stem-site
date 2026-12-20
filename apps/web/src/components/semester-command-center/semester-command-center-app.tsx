"use client";

import { ArrowLeft, CheckCircle2, ShieldCheck, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { mergeAiPacketModels } from "@/lib/semester-command-center/ai-batch";
import { downloadBlob, downloadText, generateIcs, generateJson, generateSemesterZip } from "@/lib/semester-command-center/exports";
import { processFile, validateFileBatch } from "@/lib/semester-command-center/extraction";
import { clearSemesterData, loadModel, loadPreferences, saveModel, savePreferences } from "@/lib/semester-command-center/persistence";
import { schoolPreset, settingsFromPreset } from "@/lib/semester-command-center/presets";
import { hasBlockingEventIssues, hasBlockingMeetingIssues, readyEvents, refreshIssues } from "@/lib/semester-command-center/review";
import { assertAiImportSize, normalizeAiResponse, stableId } from "@/lib/semester-command-center/schema";
import type { AiHandoffMode, CalendarExportPreferences, CourseMeeting, FileClassification, ProcessedFile, SemesterCommandCenterBackupV1, SemesterEvent, SemesterImportResult, SemesterSettings } from "@/lib/semester-command-center/types";
import { AiHandoffStage } from "./ai-handoff-stage";
import { AiImportCard } from "./ai-import-card";
import { SemesterIntakeStage } from "./semester-intake-stage";
import { SemesterPreviewStage } from "./semester-preview-stage";
import { SemesterReviewStage } from "./semester-review-stage";

type Stage = "files" | "handoff" | "review" | "preview";
type MergePreference = "primary" | "secondary";
const stages: Array<{ id: Stage; label: string }> = [{ id: "files", label: "Add files" }, { id: "handoff", label: "Create AI packet" }, { id: "review", label: "Review details" }, { id: "preview", label: "Export" }];

export function SemesterCommandCenterApp({ schoolId }: { schoolId?: string }) {
  const initialSchoolId = schoolId || "clemson";
  const initialSettings = settingsFromPreset(schoolPreset(initialSchoolId));
  const [stage, setStage] = useState<Stage>("files");
  const [settings, setSettings] = useState<SemesterSettings>(initialSettings);
  const [files, setFiles] = useState<ProcessedFile[]>([]);
  const [model, setModel] = useState<SemesterCommandCenterBackupV1>();
  const [importText, setImportText] = useState("");
  const [importResult, setImportResult] = useState<SemesterImportResult>();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("Add your schedule first, then your syllabi. Nothing is uploaded to Future of STEM.");
  const [handoffMode, setHandoffMode] = useState<AiHandoffMode>("gemini");
  const [handoffPartCount, setHandoffPartCount] = useState(1);
  const [importedPartCount, setImportedPartCount] = useState(0);
  const [batchModel, setBatchModel] = useState<SemesterCommandCenterBackupV1>();
  const modelHistoryRef = useRef<SemesterCommandCenterBackupV1[]>([]);
  const extractionControllersRef = useRef<Map<string, AbortController>>(new Map());
  const removedFileIdsRef = useRef<Set<string>>(new Set());
  const settingsEditedRef = useRef(false);
  const [historyLength, setHistoryLength] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = loadModel();
      if (saved.status === "restored") {
        setModel(refreshIssues(saved.model));
        setSettings(saved.model.semester);
        setStage("review");
        setMessage("Your structured draft was restored. Reattach original files if you need source previews or a new AI packet.");
      } else {
        const preferences = loadPreferences();
        if (preferences.school && !schoolId && !settingsEditedRef.current) setSettings((current) => ({ ...current, ...preferences }));
        if (saved.status === "invalid" || saved.status === "incompatible") setMessage(saved.message);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [schoolId]);

  useEffect(() => {
    const controllers = extractionControllersRef.current;
    return () => {
      controllers.forEach((controller) => controller.abort());
      controllers.clear();
    };
  }, []);

  useEffect(() => {
    if (!model) return;
    let timer: number | undefined;
    const saved = saveModel(model);
    if (saved.status !== "saved") {
      timer = window.setTimeout(() => setMessage(saved.message), 0);
    }
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [model]);

  useEffect(() => {
    if (stage !== "preview" || !model) return;
    void import("@/lib/semester-command-center/pdf")
      .then(({ generatePacketPdf }) => generatePacketPdf(model))
      .catch(() => undefined);
  }, [model, stage]);

  function remember(current: SemesterCommandCenterBackupV1) {
    modelHistoryRef.current = [...modelHistoryRef.current.slice(-19), current];
    setHistoryLength(modelHistoryRef.current.length);
  }

  function commitModel(next: SemesterCommandCenterBackupV1, status?: string) {
    if (model) remember(model);
    setModel(refreshIssues(next));
    if (status) setMessage(status);
  }

  async function addFiles(incoming: File[], classification: FileClassification) {
    setError("");
    const batchError = validateFileBatch(files, incoming, classification);
    if (batchError) {
      setError(batchError);
      return;
    }
    const placeholders: ProcessedFile[] = incoming.map((file) => ({ id: `pending-${crypto.randomUUID()}`, file, fileName: file.name, mimeType: file.type, size: file.size, classification, status: "extracting", extractedText: "" }));
    placeholders.forEach((placeholder) => removedFileIdsRef.current.delete(placeholder.id));
    setFiles((current) => [...current, ...placeholders]);
    setMessage(`Processing ${incoming.length} file${incoming.length === 1 ? "" : "s"} locally...`);
    for (const placeholder of placeholders) {
      if (removedFileIdsRef.current.has(placeholder.id)) continue;
      const controller = new AbortController();
      extractionControllersRef.current.set(placeholder.id, controller);
      try {
        const processed = { ...(await processFile(placeholder.file, { signal: controller.signal })), classification };
        if (controller.signal.aborted || removedFileIdsRef.current.has(placeholder.id)) continue;
        setFiles((current) => {
          if (current.some((item) => item.id === processed.id && item.id !== placeholder.id)) {
            setError(`${processed.fileName} is a duplicate and was not added twice.`);
            return current.filter((item) => item.id !== placeholder.id);
          }
          return current.map((item) => item.id === placeholder.id ? processed : item);
        });
      } catch (caught) {
        if (!controller.signal.aborted) {
          reportError(caught instanceof Error ? caught.message : `${placeholder.fileName} could not be processed.`);
        }
      } finally {
        extractionControllersRef.current.delete(placeholder.id);
      }
    }
    if (!placeholders.every((placeholder) => removedFileIdsRef.current.has(placeholder.id))) {
      setMessage("Local processing finished. Visual files will be included in the combined PDF for outside AI analysis.");
    }
  }

  function removeFile(id: string) {
    removedFileIdsRef.current.add(id);
    extractionControllersRef.current.get(id)?.abort();
    extractionControllersRef.current.delete(id);
    setFiles((current) => current.filter((file) => file.id !== id));
  }

  function persistPreferences(next: SemesterSettings) {
    const saved = savePreferences(next);
    if (saved.status !== "saved") setMessage(saved.message);
  }

  function updateSetting<K extends keyof SemesterSettings>(key: K, value: SemesterSettings[K]) {
    settingsEditedRef.current = true;
    setSettings((current) => {
      const next = { ...current, [key]: value };
      persistPreferences(next);
      return next;
    });
  }

  function selectPreset(id: string) {
    settingsEditedRef.current = true;
    const next = settingsFromPreset(schoolPreset(id));
    setSettings(next);
    persistPreferences(next);
    setMessage(`${next.school} ${next.termName} dates loaded from the verified preset.`);
  }

  function go(next: Stage) {
    setError("");
    setStage(next);
    window.requestAnimationFrame(() => {
      const target = document.getElementById(`stage-${next}`);
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      target?.focus({ preventScroll: true });
    });
  }

  function reportError(nextError: string, focusId = "stage-error") {
    setError(nextError);
    window.requestAnimationFrame(() => {
      document.getElementById(focusId)?.focus({ preventScroll: true });
      document.getElementById(focusId)?.scrollIntoView({ block: "center" });
    });
  }

  function prepareHandoff() {
    if (!settings.school.trim() || !settings.termName.trim() || !settings.startDate || !settings.endDate || settings.startDate >= settings.endDate) {
      reportError("Confirm the school, semester, and valid date range.", "semester-school");
      return;
    }
    if (!files.some((file) => file.classification === "schedule")) {
      setError("Add a screenshot of the class schedule first so the AI knows the student’s actual sections and meeting times.");
      return;
    }
    if (!files.some((file) => file.classification === "syllabus")) {
      reportError("Add at least one syllabus file.");
      return;
    }
    if (files.some((file) => file.status === "failed" || file.status === "extracting")) {
      reportError("Replace failed files or wait for local processing to finish.");
      return;
    }
    setBatchModel(undefined);
    setImportedPartCount(0);
    setHandoffPartCount(1);
    setHandoffMode("gemini");
    go("handoff");
  }

  function updateImportText(value: string) {
    try {
      assertAiImportSize(value);
      setImportText(value);
      setError("");
    } catch (caught) {
      setImportText("");
      setError(caught instanceof Error ? caught.message : "The AI response is too large to import safely.");
      window.requestAnimationFrame(() => {
        document.getElementById("ai-import-result")?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "center",
        });
      });
    }
  }

  function importResponse() {
    try {
      const sourceSummaries = files.map((source) => ({ id: source.id, fileName: source.fileName, classification: source.classification, mimeType: source.mimeType, size: source.size, pageCount: source.pageCount, status: source.status, warning: source.warning }));
      const result = normalizeAiResponse(importText, settings, sourceSummaries);
      const normalized = refreshIssues(result.model);
      setImportResult(result);
      modelHistoryRef.current = [];
      setHistoryLength(0);
      if (handoffMode === "duck" && handoffPartCount > 1) {
        const combined = batchModel ? mergeAiPacketModels(batchModel, normalized) : normalized;
        const count = importedPartCount + 1;
        setBatchModel(combined);
        setImportedPartCount(count);
        setImportText("");
        if (count < handoffPartCount) {
          setMessage(`Packet ${count} of ${handoffPartCount} imported. Process packet ${count + 1} next.`);
          return;
        }
        setModel(refreshIssues(combined));
        setMessage(`All ${handoffPartCount} packet responses were merged.`);
      } else {
        setModel(normalized);
        setMessage(`Imported ${normalized.courses.length} courses and ${normalized.events.length} possible events. Review only the flagged information.`);
      }
      go("review");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The AI response could not be imported.");
      window.requestAnimationFrame(() => document.getElementById("ai-import-result")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" }));
    }
  }

  function updateEvent(id: string, patch: Partial<SemesterEvent>) {
    if (!model) return;
    commitModel({ ...model, events: model.events.map((event) => event.id === id ? { ...event, ...patch } : event) }, "Event updated and revalidated.");
  }

  function approveEvent(id: string) {
    if (!model) return;
    if (hasBlockingEventIssues(model, id)) {
      setError("Resolve invalid details, duplicates, and conflicts before approval.");
      return;
    }
    commitModel({
      ...model,
      events: model.events.map((event) => event.id === id ? { ...event, approval: "approved", needsReview: false } : event),
      issues: model.issues.map((issue) => issue.targetId === id && (issue.kind === "needs-review" || issue.kind === "unresolved") ? { ...issue, resolved: true } : issue),
    }, "Event approved.");
    setError("");
  }

  function excludeEvent(id: string) {
    if (!model) return;
    commitModel({ ...model, events: model.events.map((event) => event.id === id ? { ...event, approval: "excluded" } : event) }, "Event excluded. Use Undo if that was a mistake.");
  }

  function updateMeeting(courseId: string, id: string, patch: Partial<CourseMeeting>) {
    if (!model) return;
    commitModel({ ...model, courses: model.courses.map((course) => course.id === courseId ? { ...course, meetings: course.meetings.map((meeting) => meeting.id === id ? { ...meeting, ...patch } : meeting) } : course) });
  }

  function approveMeeting(courseId: string, id: string) {
    if (!model) return;
    if (hasBlockingMeetingIssues(model, id)) {
      setError("Correct the meeting details or class conflict before approval.");
      return;
    }
    commitModel({
      ...model,
      courses: model.courses.map((course) => course.id === courseId ? { ...course, meetings: course.meetings.map((meeting) => meeting.id === id ? { ...meeting, needsReview: false } : meeting) } : course),
      issues: model.issues.map((issue) => issue.targetId === id && (issue.kind === "needs-review" || issue.kind === "unresolved") ? { ...issue, resolved: true } : issue),
    }, "Recurring meeting approved.");
  }

  function approveReady() {
    if (!model) return;
    const ids = new Set(readyEvents(model).map((event) => event.id));
    commitModel({ ...model, events: model.events.map((event) => ids.has(event.id) ? { ...event, approval: "approved" } : event) }, `${ids.size} clean event${ids.size === 1 ? "" : "s"} approved.`);
  }

  function addManual(input: { courseId: string; title: string; type: string; startDate: string; startTime?: string }) {
    if (!model || !input.courseId || !input.title.trim() || !input.startDate) {
      setError("Manual events need a course, title, and date.");
      return;
    }
    const event: SemesterEvent = {
      id: stableId(`manual:${input.courseId}:${input.title}:${input.startDate}:${input.startTime || ""}`),
      courseId: input.courseId,
      title: input.title.trim(),
      type: input.type as SemesterEvent["type"],
      startDate: input.startDate,
      startTime: input.startTime,
      allDay: !input.startTime,
      importance: "unknown",
      confidence: "high",
      needsReview: false,
      approval: "draft",
      sourceReferences: [{ fileName: "Manual entry", snippet: input.title.trim() }],
    };
    commitModel({ ...model, events: [...model.events, event] }, "Manual event added as a draft and checked with the same validation rules.");
    setError("");
  }

  function markUnresolved(id: string) {
    if (!model) return;
    const event = model.events.find((item) => item.id === id);
    if (!event) return;
    const note = `${event.title}: student marked this record unresolved during review.`;
    commitModel({
      ...model,
      events: model.events.map((item) => item.id === id ? { ...item, approval: "draft", needsReview: true } : item),
      unresolved: model.unresolved.includes(note) ? model.unresolved : [...model.unresolved, note],
    }, "Record kept in the packet for verification and excluded from calendar exports.");
  }

  function keepBoth(primaryId: string, secondaryId: string) {
    if (!model) return;
    commitModel({
      ...model,
      issues: model.issues.map((issue) => issue.kind === "duplicate" && ((issue.targetId === primaryId && issue.relatedIds?.includes(secondaryId)) || (issue.targetId === secondaryId && issue.relatedIds?.includes(primaryId))) ? { ...issue, resolved: true } : issue),
    }, "Both records kept. Only the duplicate warning was resolved.");
  }

  function mergeEvents(primaryId: string, secondaryId: string, preference: MergePreference) {
    if (!model) return;
    const first = model.events.find((event) => event.id === primaryId);
    const second = model.events.find((event) => event.id === secondaryId);
    if (!first || !second) return;
    const preferred = preference === "primary" ? first : second;
    const fallback = preference === "primary" ? second : first;
    const references = [...first.sourceReferences, ...second.sourceReferences].filter((reference, index, all) => all.findIndex((candidate) => `${candidate.sourceId || ""}|${candidate.fileName}|${candidate.page || ""}|${candidate.snippet || ""}` === `${reference.sourceId || ""}|${reference.fileName}|${reference.page || ""}|${reference.snippet || ""}`) === index);
    const merged: SemesterEvent = {
      ...preferred,
      id: primaryId,
      courseId: preferred.courseId || fallback.courseId,
      title: preferred.title || fallback.title,
      type: preferred.type === "unknown" && fallback.type !== "unknown" ? fallback.type : preferred.type,
      originalType: preferred.originalType || fallback.originalType,
      description: preferred.description || fallback.description,
      startDate: preferred.startDate || fallback.startDate,
      startTime: preferred.startTime || fallback.startTime,
      endDate: preferred.endDate || fallback.endDate,
      endTime: preferred.endTime || fallback.endTime,
      location: preferred.location || fallback.location,
      reminderDaysBefore: preferred.reminderDaysBefore ?? fallback.reminderDaysBefore,
      gradeWeightPercent: preferred.gradeWeightPercent ?? fallback.gradeWeightPercent,
      approval: "draft",
      needsReview: false,
      sourceReferences: references,
    };
    commitModel({
      ...model,
      events: model.events.map((event) => event.id === primaryId ? merged : event.id === secondaryId ? { ...event, approval: "excluded" } : event),
      issues: model.issues.map((issue) => issue.targetId === primaryId || issue.targetId === secondaryId || issue.relatedIds?.includes(primaryId) || issue.relatedIds?.includes(secondaryId) ? { ...issue, resolved: true } : issue),
    }, "Duplicate records merged into one draft. Review and approve the merged record.");
  }

  function undoLastChange() {
    const previous = modelHistoryRef.current.at(-1);
    if (!previous) return;
    modelHistoryRef.current = modelHistoryRef.current.slice(0, -1);
    setHistoryLength(modelHistoryRef.current.length);
    setModel(previous);
    setMessage("Last review change undone.");
    setError("");
  }

  function setPreferences(preferences: CalendarExportPreferences) {
    if (model) setModel({ ...model, calendarPreferences: preferences });
  }

  async function downloadPdf() {
    if (!model) return;
    setMessage("Building reference packet PDF…");
    try {
      const { generatePacketPdf } = await import("@/lib/semester-command-center/pdf");
      downloadBlob(await generatePacketPdf(model), `${fileSafe(settings.termName)}-reference-packet.pdf`);
      setMessage("Your reference packet PDF is ready.");
    } catch (caught) {
      reportError(caught instanceof Error ? caught.message : "The reference packet PDF could not be built.");
    }
  }

  async function downloadAll() {
    if (!model) return;
    setMessage("Building the executive PDF, calendar, and backup…");
    try {
      downloadBlob(await generateSemesterZip(model), `${fileSafe(settings.termName)}-semester.zip`);
      setMessage("Your semester ZIP is ready.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Combined download failed.");
    }
  }

  function clearAll() {
    clearSemesterData();
    extractionControllersRef.current.forEach((controller) => controller.abort());
    extractionControllersRef.current.clear();
    removedFileIdsRef.current.clear();
    setFiles([]);
    setModel(undefined);
    setImportText("");
    setImportResult(undefined);
    setBatchModel(undefined);
    setImportedPartCount(0);
    modelHistoryRef.current = [];
    setHistoryLength(0);
    setSettings(settingsFromPreset(schoolPreset(initialSchoolId)));
    setError("");
    setMessage("Semester data cleared from this browser.");
    go("files");
  }

  return (
    <main className="min-h-screen bg-fos-paper text-fos-ink">
      <section className="border-b-2 border-fos-ink bg-fos-cream">
        <div className="mx-auto max-w-7xl px-5 py-5 md:px-8 md:py-6">
          <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div><p className="fos-eyebrow text-fos-red">Local-first student tool</p><h1 className="mt-1 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">Semester Command Center</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-fos-ink/75 sm:text-base">Add your schedule first, then your syllabi. Review every imported detail before export.</p></div>
            <div className="flex items-center gap-2 border-2 border-fos-primary/30 bg-white px-3 py-2 text-sm font-semibold"><ShieldCheck className="h-4 w-4 text-fos-primary" aria-hidden="true" />Files stay on this device</div>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 py-5 md:px-8">
        <Progress stage={stage} />
        <Alert className="mt-4 border-2 border-fos-primary/25 bg-fos-mint/15" role="status" aria-live="polite">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Workspace status</AlertTitle>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
        {error ? <Alert id="stage-error" tabIndex={-1} variant="destructive" className="mt-3 scroll-mt-24 border-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fos-primary" role="alert"><TriangleAlert className="h-4 w-4" aria-hidden="true" /><AlertTitle>This stage needs attention</AlertTitle><AlertDescription>{error}</AlertDescription></Alert> : null}
        <div id={`stage-${stage}`} tabIndex={-1} className="scroll-mt-24 pt-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fos-primary">
          {stage === "files" ? <SemesterIntakeStage settings={settings} files={files} error={error} onSetting={updateSetting} onPreset={selectPreset} onAdd={addFiles} onRemove={removeFile} onContinue={prepareHandoff} /> : null}
          {stage === "handoff" ? <div className="space-y-5"><button type="button" className="inline-flex min-h-11 items-center gap-2 font-bold text-fos-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-fos-primary" onClick={() => go("files")}><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to files</button><AiHandoffStage settings={settings} files={files} activePartIndex={importedPartCount} onBundleReady={(mode, count) => { setHandoffMode(mode); setHandoffPartCount(count); }} onMessage={setMessage} onError={setError} /><AiImportCard value={importText} mode={handoffMode} partCount={handoffPartCount} importedPartCount={importedPartCount} onChange={updateImportText} onImport={importResponse} onFileError={setError} error={error} resultMessage={importResult ? `${importResult.diagnostics.length} diagnostic note${importResult.diagnostics.length === 1 ? "" : "s"}; ${importResult.rekeyedIds.length} ID collision${importResult.rekeyedIds.length === 1 ? "" : "s"} repaired.` : undefined} /></div> : null}
          {stage === "review" && model ? <SemesterReviewStage model={model} files={files} canUndo={historyLength > 0} onUndo={undoLastChange} onBack={() => go("handoff")} onReattach={() => { setMessage("Your structured draft is still here. Reattach the original schedule and syllabi for source previews or a new AI packet."); go("files"); }} onUpdateEvent={updateEvent} onApproveEvent={approveEvent} onExcludeEvent={excludeEvent} onMarkUnresolved={markUnresolved} onKeepBoth={keepBoth} onMergeEvents={mergeEvents} onUpdateMeeting={updateMeeting} onApproveMeeting={approveMeeting} onApproveReady={approveReady} onAddManual={addManual} onPreview={() => go("preview")} /> : null}
          {stage === "preview" && model ? <SemesterPreviewStage model={model} onPreferences={setPreferences} onDownloadAll={downloadAll} onDownloadPdf={downloadPdf} onDownloadIcs={() => downloadText(generateIcs(model), `${fileSafe(settings.termName)}-calendar.ics`, "text/calendar;charset=utf-8")} onDownloadJson={() => downloadText(generateJson(model), `${fileSafe(settings.termName)}-backup.json`, "application/json;charset=utf-8")} onBack={() => go("review")} onClear={clearAll} /> : null}
        </div>
      </div>
    </main>
  );
}

function Progress({ stage }: { stage: Stage }) {
  const active = stages.findIndex((item) => item.id === stage);
  return <nav aria-label="Semester setup progress"><ol className="grid grid-cols-4 border-2 border-fos-ink bg-white">{stages.map((item, index) => <li key={item.id} aria-current={index === active ? "step" : undefined} className={cn("flex min-h-12 items-center justify-center gap-2 border-r px-2 text-center text-xs font-bold last:border-r-0 sm:text-sm", index === active && "bg-fos-primary text-white", index < active && "bg-fos-mint/35 text-fos-primary", index > active && "text-muted-foreground")}><span className="font-mono" aria-hidden="true">{index + 1}</span><span className="sr-only sm:not-sr-only">{item.label}</span></li>)}</ol></nav>;
}

function fileSafe(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "semester";
}
