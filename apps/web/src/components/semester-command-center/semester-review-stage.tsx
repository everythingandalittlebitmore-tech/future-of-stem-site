"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Plus, RotateCcw, Search, Trash2, UploadCloud } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { eventIssueKinds, hasBlockingEventIssues, readyEvents } from "@/lib/semester-command-center/review";
import { EVENT_TYPES, type CourseMeeting, type ProcessedFile, type ReviewIssue, type SemesterCommandCenterBackupV1, type SemesterEvent } from "@/lib/semester-command-center/types";
import { EventEditorDialog } from "./event-editor-dialog";
import { SourceEvidenceDialog } from "./source-evidence-dialog";

type MergePreference = "primary" | "secondary";

interface ReviewProps {
  model: SemesterCommandCenterBackupV1;
  files: ProcessedFile[];
  canUndo: boolean;
  onUndo: () => void;
  onBack: () => void;
  onReattach: () => void;
  onUpdateEvent: (id: string, patch: Partial<SemesterEvent>) => void;
  onApproveEvent: (id: string) => void;
  onExcludeEvent: (id: string) => void;
  onMarkUnresolved: (id: string) => void;
  onKeepBoth: (primaryId: string, secondaryId: string) => void;
  onMergeEvents: (primaryId: string, secondaryId: string, preference: MergePreference) => void;
  onUpdateMeeting: (courseId: string, id: string, patch: Partial<CourseMeeting>) => void;
  onApproveMeeting: (courseId: string, id: string) => void;
  onApproveReady: () => void;
  onAddManual: (event: { courseId: string; title: string; type: string; startDate: string; startTime?: string }) => void;
  onPreview: () => void;
}

export function SemesterReviewStage(props: ReviewProps) {
  const { model, files, canUndo, onUndo, onBack, onReattach, onUpdateEvent, onApproveEvent, onExcludeEvent, onMarkUnresolved, onKeepBoth, onMergeEvents, onUpdateMeeting, onApproveMeeting, onApproveReady, onAddManual, onPreview } = props;
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [courseId, setCourseId] = useState("all");
  const [status, setStatus] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [issueIndex, setIssueIndex] = useState(0);
  const [manual, setManual] = useState({ courseId: model.courses[0]?.id || "", title: "", type: "assignment", startDate: "", startTime: "" });
  const activeIssues = model.issues.filter((issue) => !issue.resolved);
  const ready = readyEvents(model);

  const events = useMemo(() => model.events.filter((event) => {
    const kinds = eventIssueKinds(model, event.id);
    const text = `${event.title} ${model.courses.find((course) => course.id === event.courseId)?.code || ""}`.toLowerCase();
    const statusMatches = status === "all"
      || (status === "issues" && kinds.size > 0)
      || (status === "ready" && kinds.size === 0 && event.approval === "draft")
      || status === event.approval
      || kinds.has(status as ReviewIssue["kind"]);
    return (type === "all" || event.type === type)
      && (courseId === "all" || event.courseId === courseId)
      && (!search || text.includes(search.toLowerCase()))
      && (!startDate || event.startDate >= startDate)
      && (!endDate || event.startDate <= endDate)
      && statusMatches;
  }), [courseId, endDate, model, search, startDate, status, type]);

  const flagged = events.filter((event) => eventIssueKinds(model, event.id).size > 0);
  const clean = events.filter((event) => eventIssueKinds(model, event.id).size === 0);
  const currentIssueIndex = flagged.length ? Math.min(issueIndex, flagged.length - 1) : 0;
  const currentIssueEvent = flagged[currentIssueIndex];

  function moveIssue(direction: -1 | 1) {
    if (!flagged.length) return;
    const next = (currentIssueIndex + direction + flagged.length) % flagged.length;
    setIssueIndex(next);
    scrollToEvent(flagged[next].id);
  }

  function approveAndNext() {
    if (!currentIssueEvent) return;
    const next = flagged[(currentIssueIndex + 1) % flagged.length];
    onApproveEvent(currentIssueEvent.id);
    if (next && next.id !== currentIssueEvent.id) window.requestAnimationFrame(() => scrollToEvent(next.id));
  }

  function scrollToEvent(id: string) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`review-event-${id}`)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }

  return (
    <section className="space-y-5" aria-labelledby="review-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="ghost" onClick={onBack}><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to AI handoff</Button>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={onReattach}><UploadCloud className="h-4 w-4" aria-hidden="true" />Reattach source files</Button>
          <Button type="button" variant="outline" onClick={onUndo} disabled={!canUndo}><RotateCcw className="h-4 w-4" aria-hidden="true" />Undo last change</Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4"><Metric label="Courses" value={model.courses.length} /><Metric label="Meetings" value={model.courses.flatMap((course) => course.meetings).length} /><Metric label="Needs review" value={activeIssues.length} /><Metric label="Ready" value={ready.length} /></div>

      <Card className="border-2 border-fos-ink/15 shadow-none" role="region" aria-labelledby="review-heading">
        <CardHeader><CardTitle id="review-heading">Recurring classes</CardTitle><CardDescription>These meetings come from the student schedule and repeat only through the end of classes.</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          {model.courses.flatMap((course) => course.meetings.map((meeting) => <MeetingCard key={meeting.id} courseLabel={course.code || course.title} meeting={meeting} issues={model.issues.filter((issue) => issue.targetId === meeting.id && !issue.resolved)} files={files} onUpdate={(patch) => onUpdateMeeting(course.id, meeting.id, patch)} onApprove={() => onApproveMeeting(course.id, meeting.id)} />))}
          {!model.courses.some((course) => course.meetings.length) ? <p className="border-2 border-dashed p-5 text-sm text-muted-foreground">No recurring classes were imported. Reattach the schedule or add the meeting information before export.</p> : null}
        </CardContent>
      </Card>

      <Card className="border-2 border-fos-ink/15 shadow-none">
        <CardHeader><CardTitle>Course events</CardTitle><CardDescription>Resolve exceptions first. Ready and approved items stay collapsed.</CardDescription></CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            <label className="relative min-w-0"><span className="sr-only">Search deadlines</span><Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" aria-hidden="true" /><Input name="review-search" autoComplete="off" value={search} onChange={(event) => setSearch(event.target.value)} className="min-h-11 pl-9" placeholder="Search deadlines…" /></label>
            <Filter label="Course" value={courseId} onChange={setCourseId} options={[{ value: "all", label: "All courses" }, ...model.courses.map((course) => ({ value: course.id, label: course.code || course.title }))]} />
            <Filter label="Event type" value={type} onChange={setType} options={[{ value: "all", label: "All event types" }, ...EVENT_TYPES.map((eventType) => ({ value: eventType, label: titleCase(eventType) }))]} />
            <Filter label="Status" value={status} onChange={setStatus} options={[
              { value: "issues", label: "All flagged items" }, { value: "all", label: "All statuses" }, { value: "ready", label: "Ready drafts" }, { value: "approved", label: "Approved" }, { value: "excluded", label: "Excluded" },
              { value: "invalid", label: "Invalid or incomplete" }, { value: "needs-review", label: "Needs review" }, { value: "duplicate", label: "Possible duplicates" }, { value: "conflict", label: "Conflicts" }, { value: "unresolved", label: "Unresolved" },
            ]} />
            <LabeledInput label="From date" type="date" value={startDate} onChange={setStartDate} />
            <LabeledInput label="Through date" type="date" value={endDate} onChange={setEndDate} />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-2 border-fos-primary/20 bg-fos-mint/10 p-3">
            <div>
              <p className="font-extrabold">Issue navigator</p>
              <p className="text-sm text-muted-foreground">{flagged.length ? `${currentIssueIndex + 1} of ${flagged.length}: ${currentIssueEvent?.title}` : "No flagged events match the current filters."}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => moveIssue(-1)} disabled={!flagged.length} aria-label="Previous flagged event"><ChevronLeft className="h-4 w-4" aria-hidden="true" />Previous</Button>
              <Button type="button" variant="outline" onClick={() => moveIssue(1)} disabled={!flagged.length}>Next<ChevronRight className="h-4 w-4" aria-hidden="true" /></Button>
              <Button type="button" onClick={approveAndNext} disabled={!currentIssueEvent || hasBlockingEventIssues(model, currentIssueEvent.id)}><Check className="h-4 w-4" aria-hidden="true" />Approve &amp; Next</Button>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {flagged.map((event) => <EventCard key={event.id} model={model} event={event} files={files} onUpdate={(patch) => onUpdateEvent(event.id, patch)} onApprove={() => onApproveEvent(event.id)} onExclude={() => onExcludeEvent(event.id)} onMarkUnresolved={() => onMarkUnresolved(event.id)} onKeepBoth={(relatedId) => onKeepBoth(event.id, relatedId)} onMerge={(relatedId, preference) => onMergeEvents(event.id, relatedId, preference)} />)}
            {!flagged.length ? <p className="border-2 border-dashed p-5 text-sm text-muted-foreground">No flagged events match these filters.</p> : null}
            {clean.length ? <details className="border-2 border-fos-primary/20 bg-fos-mint/10"><summary className="min-h-11 cursor-pointer px-4 py-3 font-extrabold focus-visible:ring-2 focus-visible:ring-fos-primary">Ready and approved items ({clean.length})</summary><div className="space-y-3 border-t p-3">{clean.map((event) => <EventCard key={event.id} model={model} event={event} files={files} onUpdate={(patch) => onUpdateEvent(event.id, patch)} onApprove={() => onApproveEvent(event.id)} onExclude={() => onExcludeEvent(event.id)} onMarkUnresolved={() => onMarkUnresolved(event.id)} onKeepBoth={(relatedId) => onKeepBoth(event.id, relatedId)} onMerge={(relatedId, preference) => onMergeEvents(event.id, relatedId, preference)} />)}</div></details> : null}
          </div>
        </CardContent>
      </Card>

      <Card className="border-2 border-fos-ink/15 shadow-none"><CardHeader><CardTitle>Manual event</CardTitle><CardDescription>Manual entries use the same validation and approval path as imported records.</CardDescription></CardHeader><CardContent className="grid gap-2 md:grid-cols-2 xl:grid-cols-[1fr_1.6fr_1fr_1fr_1fr_auto]"><Filter label="Manual event course" value={manual.courseId} onChange={(value) => setManual((current) => ({ ...current, courseId: value }))} options={model.courses.map((course) => ({ value: course.id, label: course.code || course.title }))} /><label className="grid gap-1 text-xs font-bold"><span>Event title</span><Input name="manual-event-title" autoComplete="off" value={manual.title} onChange={(event) => setManual((current) => ({ ...current, title: event.target.value }))} placeholder="Example: Project proposal…" /></label><Filter label="Manual event type" value={manual.type} onChange={(value) => setManual((current) => ({ ...current, type: value }))} options={EVENT_TYPES.map((eventType) => ({ value: eventType, label: titleCase(eventType) }))} /><LabeledInput label="Manual event date" type="date" value={manual.startDate} onChange={(value) => setManual((current) => ({ ...current, startDate: value }))} /><LabeledInput label="Manual event time" type="time" value={manual.startTime} onChange={(value) => setManual((current) => ({ ...current, startTime: value }))} /><Button className="min-h-11 self-end" onClick={() => { onAddManual({ ...manual, startTime: manual.startTime || undefined }); setManual((current) => ({ ...current, title: "", startDate: "", startTime: "" })); }}><Plus className="h-4 w-4" aria-hidden="true" />Add Event</Button></CardContent></Card>

      <div className="sticky bottom-3 z-20 flex flex-col gap-3 border-2 border-fos-ink bg-white p-3 shadow-[5px_5px_0_rgba(22,33,31,0.18)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2"><Button className="min-h-11" variant="outline" onClick={onApproveReady} disabled={!ready.length}><Check className="h-4 w-4" aria-hidden="true" />Approve All Ready ({ready.length})</Button><span className="self-center text-sm text-muted-foreground">{activeIssues.length} issue{activeIssues.length === 1 ? "" : "s"} remain</span></div>
        <Button size="lg" onClick={onPreview}><CalendarDays className="h-4 w-4" aria-hidden="true" />Preview My Semester<ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
      </div>
    </section>
  );
}

function MeetingCard({ courseLabel, meeting, issues, files, onUpdate, onApprove }: { courseLabel: string; meeting: CourseMeeting; issues: ReviewIssue[]; files: ProcessedFile[]; onUpdate: (patch: Partial<CourseMeeting>) => void; onApprove: () => void }) {
  return <article className={`border-2 p-3 ${issues.length ? "border-fos-red/30 bg-fos-red/5" : "border-fos-ink/10 bg-white"}`}><div className="grid gap-2 lg:grid-cols-[150px_1fr_140px_140px_1fr] lg:items-end"><strong className="self-center break-words">{courseLabel}</strong><LabeledInput label={`Days for ${courseLabel}`} value={meeting.days.join(", ")} commitOnBlur onChange={(value) => onUpdate({ days: value.split(/[,/]/).map((item) => item.trim()).filter(Boolean) })} /><LabeledInput label={`Start time for ${courseLabel}`} type="time" value={meeting.startTime || ""} onChange={(value) => onUpdate({ startTime: value || undefined })} /><LabeledInput label={`End time for ${courseLabel}`} type="time" value={meeting.endTime || ""} onChange={(value) => onUpdate({ endTime: value || undefined })} /><LabeledInput label={`Location for ${courseLabel}`} value={meeting.location || ""} commitOnBlur onChange={(value) => onUpdate({ location: value || undefined })} placeholder="Location…" /></div><IssueDetails issues={issues} /><div className="mt-2 flex flex-wrap items-center gap-2">{issues.length ? <Badge variant="destructive">{issues.length} issue{issues.length === 1 ? "" : "s"}</Badge> : <Badge variant="secondary">Ready</Badge>}<SourceEvidenceDialog references={meeting.sourceReferences} files={files} /><span className="flex-1" /><Button className="min-h-11" size="sm" onClick={onApprove} disabled={!issues.length || issues.some((issue) => issue.kind === "invalid" || issue.kind === "conflict")}><Check className="h-4 w-4" aria-hidden="true" />Approve Meeting</Button></div></article>;
}

function EventCard({ model, event, files, onUpdate, onApprove, onExclude, onMarkUnresolved, onKeepBoth, onMerge }: { model: SemesterCommandCenterBackupV1; event: SemesterEvent; files: ProcessedFile[]; onUpdate: (patch: Partial<SemesterEvent>) => void; onApprove: () => void; onExclude: () => void; onMarkUnresolved: () => void; onKeepBoth: (relatedId: string) => void; onMerge: (relatedId: string, preference: MergePreference) => void }) {
  const kinds = eventIssueKinds(model, event.id);
  const blocked = kinds.has("invalid") || kinds.has("duplicate") || kinds.has("conflict");
  const issues = model.issues.filter((issue) => issue.targetId === event.id && !issue.resolved);
  const duplicate = issues.find((issue) => issue.kind === "duplicate" && issue.relatedIds?.length);
  const relatedId = duplicate?.relatedIds?.[0];
  const related = model.events.find((item) => item.id === relatedId);
  return <article id={`review-event-${event.id}`} className={`scroll-mt-28 border-2 p-3 ${kinds.size ? "border-fos-red/30 bg-fos-red/5" : "border-fos-ink/10 bg-white"}`}><div className="grid gap-2 lg:grid-cols-[140px_1fr_150px_130px]"><Filter label={`Type for ${event.title}`} value={event.type} onChange={(value) => onUpdate({ type: value as SemesterEvent["type"], originalType: undefined })} options={[...(event.type === "unknown" ? [{ value: "unknown", label: `Unknown: ${event.originalType || "type"}` }] : []), ...EVENT_TYPES.map((eventType) => ({ value: eventType, label: titleCase(eventType) }))]} /><LabeledInput label={`Title for ${event.title}`} value={event.title} commitOnBlur onChange={(value) => onUpdate({ title: value })} /><LabeledInput label={`Date for ${event.title}`} type="date" value={event.startDate} onChange={(value) => onUpdate({ startDate: value })} /><LabeledInput label={`Time for ${event.title}`} type="time" value={event.startTime || ""} onChange={(value) => onUpdate({ startTime: value || undefined, allDay: !value })} /></div><IssueDetails issues={issues} /><div className="mt-2 flex flex-wrap items-center gap-2">{Array.from(kinds).map((kind) => <Badge key={kind} variant={kind === "invalid" ? "destructive" : "outline"}>{titleCase(kind)}</Badge>)}<Badge variant="secondary">{titleCase(event.approval)}</Badge>{event.isExtraCredit ? <Badge>Extra credit</Badge> : null}<SourceEvidenceDialog references={event.sourceReferences} files={files} /><span className="flex-1" /><EventEditorDialog event={event} courses={model.courses} onSave={onUpdate} onMarkUnresolved={onMarkUnresolved} /><Button className="min-h-11" size="sm" variant="outline" onClick={onExclude}><Trash2 className="h-4 w-4" aria-hidden="true" />Exclude</Button><Button className="min-h-11" size="sm" onClick={onApprove} disabled={blocked || event.approval === "excluded"}><Check className="h-4 w-4" aria-hidden="true" />Approve</Button></div>{relatedId && related ? <details className="mt-3 border-2 border-fos-gold/40 bg-fos-gold/10 p-3"><summary className="min-h-11 cursor-pointer py-2 font-bold focus-visible:ring-2 focus-visible:ring-fos-primary">Resolve possible duplicate</summary><p className="text-sm leading-6">Related record: <strong>{related.title}</strong> on {related.startDate}. Choose which record supplies conflicting values; unique source citations are retained.</p><div className="mt-3 flex flex-wrap gap-2"><Button className="min-h-11" size="sm" onClick={() => onMerge(relatedId, "primary")}>Merge, keep this record’s values</Button><Button className="min-h-11" size="sm" variant="outline" onClick={() => onMerge(relatedId, "secondary")}>Merge, keep related values</Button><Button className="min-h-11" size="sm" variant="outline" onClick={() => onKeepBoth(relatedId)}>Keep Both</Button></div></details> : null}</article>;
}

function IssueDetails({ issues }: { issues: ReviewIssue[] }) {
  if (!issues.length) return null;
  return <ul className="mt-2 space-y-1 text-sm text-fos-red">{issues.map((issue) => <li key={issue.id}><strong>{issue.title}:</strong> {issue.detail}</li>)}</ul>;
}

function Filter({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: Array<{ value: string; label: string }> }) {
  return <label className="grid gap-1 text-xs font-bold"><span>{label}</span><select name={label.toLowerCase().replace(/\s+/g, "-")} value={value} onChange={(event) => onChange(event.target.value)} className="min-h-11 min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm">{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>;
}

function LabeledInput({ label, value, onChange, type = "text", placeholder, commitOnBlur = false }: { label: string; value: string; onChange: (value: string) => void; type?: string; placeholder?: string; commitOnBlur?: boolean }) {
  if (commitOnBlur) return <BlurCommitInput key={value} label={label} value={value} onChange={onChange} type={type} placeholder={placeholder} />;
  return <label className="grid min-w-0 gap-1 text-xs font-bold"><span>{label}</span><Input name={fieldName(label)} autoComplete="off" type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="min-h-11 min-w-0" /></label>;
}

function BlurCommitInput({ label, value, onChange, type, placeholder }: { label: string; value: string; onChange: (value: string) => void; type: string; placeholder?: string }) {
  const [draft, setDraft] = useState(value);
  function commit() { if (draft !== value) onChange(draft); }
  return <label className="grid min-w-0 gap-1 text-xs font-bold"><span>{label}</span><Input name={fieldName(label)} autoComplete="off" type={type} value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={commit} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }} placeholder={placeholder} className="min-h-11 min-w-0" /></label>;
}

function fieldName(label: string) { return label.toLowerCase().replace(/[^a-z0-9]+/g, "-"); }

function Metric({ label, value }: { label: string; value: number }) {
  return <Card className="border-2 shadow-none"><CardContent className="p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</p><p className="mt-1 text-3xl font-extrabold text-fos-primary tabular-nums">{value}</p></CardContent></Card>;
}

function titleCase(value: string): string {
  return value.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}
