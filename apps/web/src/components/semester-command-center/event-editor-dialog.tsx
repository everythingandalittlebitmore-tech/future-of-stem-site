"use client";

import { useState } from "react";
import { CircleAlert, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EVENT_TYPES, type Course, type SemesterEvent } from "@/lib/semester-command-center/types";

interface EventEditorDialogProps {
  event: SemesterEvent;
  courses: Course[];
  onSave: (patch: Partial<SemesterEvent>) => void;
  onMarkUnresolved: () => void;
}

export function EventEditorDialog({ event, courses, onSave, onMarkUnresolved }: EventEditorDialogProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(event);
  function change<K extends keyof SemesterEvent>(key: K, value: SemesterEvent[K]) { setDraft((current) => ({ ...current, [key]: value })); }
  function handleOpen(next: boolean) { if (next) setDraft(event); setOpen(next); }
  function save() { onSave({ courseId: draft.courseId, title: draft.title, type: draft.type, originalType: draft.type === "unknown" ? draft.originalType : undefined, description: draft.description, startDate: draft.startDate, startTime: draft.startTime, endDate: draft.endDate, endTime: draft.endTime, allDay: draft.allDay, location: draft.location, reminderDaysBefore: draft.reminderDaysBefore, needsReview: false }); setOpen(false); }
  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild><Button size="sm" variant="outline"><Pencil className="h-4 w-4" />Edit details</Button></DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>Edit semester event</DialogTitle><DialogDescription>Changes use the same validation rules as imported and manual events.</DialogDescription></DialogHeader>
        <div className="grid gap-4 py-2 sm:grid-cols-2">
          <Field label="Course"><select name="event-course" autoComplete="off" value={draft.courseId} onChange={(changeEvent) => change("courseId", changeEvent.target.value)} className="min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">{courses.map((course) => <option key={course.id} value={course.id}>{course.code || course.title}</option>)}</select></Field>
          <Field label="Event type"><select name="event-type" autoComplete="off" value={draft.type} onChange={(changeEvent) => change("type", changeEvent.target.value as SemesterEvent["type"])} className="min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">{draft.type === "unknown" ? <option value="unknown">Unknown: {draft.originalType || "type"}</option> : null}{EVENT_TYPES.map((type) => <option key={type} value={type}>{titleCase(type)}</option>)}</select></Field>
          <Field label="Title"><Input name="event-title" autoComplete="off" value={draft.title} onChange={(changeEvent) => change("title", changeEvent.target.value)} /></Field>
          <Field label="Location"><Input name="event-location" autoComplete="off" value={draft.location || ""} onChange={(changeEvent) => change("location", changeEvent.target.value || undefined)} /></Field>
          <Field label="Start date"><Input name="event-start-date" autoComplete="off" type="date" value={draft.startDate} onChange={(changeEvent) => change("startDate", changeEvent.target.value)} /></Field>
          <Field label="Start time"><Input name="event-start-time" autoComplete="off" type="time" value={draft.startTime || ""} onChange={(changeEvent) => { change("startTime", changeEvent.target.value || undefined); change("allDay", !changeEvent.target.value); }} /></Field>
          <Field label="End date"><Input name="event-end-date" autoComplete="off" type="date" value={draft.endDate || ""} onChange={(changeEvent) => change("endDate", changeEvent.target.value || undefined)} /></Field>
          <Field label="End time"><Input name="event-end-time" autoComplete="off" type="time" value={draft.endTime || ""} onChange={(changeEvent) => change("endTime", changeEvent.target.value || undefined)} /></Field>
          <Field label="Reminder days before"><Input name="event-reminder-days" autoComplete="off" type="number" min={0} max={60} value={draft.reminderDaysBefore ?? ""} placeholder="Semester default" onChange={(changeEvent) => change("reminderDaysBefore", changeEvent.target.value === "" ? undefined : Number(changeEvent.target.value))} /></Field>
          <label className="flex min-h-11 items-center gap-3 self-end border px-3 text-sm font-bold"><input name="event-all-day" type="checkbox" checked={draft.allDay} onChange={(changeEvent) => change("allDay", changeEvent.target.checked)} />All-day event</label>
          <Field label="Description" className="sm:col-span-2"><Textarea name="event-description" autoComplete="off" value={draft.description || ""} onChange={(changeEvent) => change("description", changeEvent.target.value || undefined)} /></Field>
        </div>
        <DialogFooter className="gap-2 sm:justify-between"><Button variant="outline" onClick={() => { onMarkUnresolved(); setOpen(false); }}><CircleAlert className="h-4 w-4" />Mark unresolved</Button><Button onClick={save}>Save and validate</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) { return <label className={`grid gap-1.5 text-sm font-bold ${className}`}>{label}{children}</label>; }
function titleCase(value: string): string { return value.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" "); }
