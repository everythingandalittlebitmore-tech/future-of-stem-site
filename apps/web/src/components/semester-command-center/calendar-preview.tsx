"use client";

import { useMemo, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import { AlertTriangle, BellRing, CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildCalendarRecords, calendarPreferences } from "@/lib/semester-command-center/calendar-records";
import { EVENT_TYPES, type CalendarExportPreferences, type CalendarRecord, type SemesterCommandCenterBackupV1 } from "@/lib/semester-command-center/types";

interface CalendarPreviewProps {
  model: SemesterCommandCenterBackupV1;
  showReminders: boolean;
  onPreferencesChange?: (preferences: CalendarExportPreferences) => void;
}

export function CalendarPreview({ model, showReminders, onPreferencesChange }: CalendarPreviewProps) {
  const [courseFilter, setCourseFilter] = useState("all"); const [typeFilter, setTypeFilter] = useState("all");
  const [localPreferences, setLocalPreferences] = useState(() => calendarPreferences(model));
  const [calendarOpen, setCalendarOpen] = useState(false);
  const previewModel = useMemo(() => ({ ...model, calendarPreferences: localPreferences }), [model, localPreferences]);
  const records = buildCalendarRecords(previewModel, showReminders).filter((record) => courseFilter === "all" || record.courseId === courseFilter);
  const filtered = records.filter((record) => typeFilter === "all" || record.kind === "meeting" || record.kind === "meeting-override" || model.events.find((event) => event.id === record.sourceId)?.type === typeFilter);
  const calendarEvents = filtered.flatMap((record) => expandRecord(record, model));
  const agenda = filtered.filter((record) => record.kind !== "meeting").sort((a, b) => a.startDate.localeCompare(b.startDate));

  function setPreferences(preferences: CalendarExportPreferences) { setLocalPreferences(preferences); onPreferencesChange?.(preferences); }

  return (
    <div className="space-y-4">
      <Card className="border-2 border-fos-primary/25 bg-fos-mint/10 shadow-none">
        <CardHeader><CardTitle className="text-lg">What goes into your calendar?</CardTitle></CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-3">
          <ModeButton active={localPreferences.mode === "exclude-homework"} title="Everything except homework" detail="Recommended default" onClick={() => setPreferences({ mode: "exclude-homework", homeworkCourseIds: [] })} />
          <ModeButton active={localPreferences.mode === "include-homework"} title="Include homework too" detail="Adds every approved homework item" onClick={() => setPreferences({ mode: "include-homework", homeworkCourseIds: model.courses.map((course) => course.id) })} />
          <ModeButton active={localPreferences.mode === "custom"} title="Customize by course" detail="Choose which homework sets appear" onClick={() => setPreferences({ mode: "custom", homeworkCourseIds: localPreferences.homeworkCourseIds })} />
          {localPreferences.mode === "custom" ? <div className="grid gap-2 border-t pt-3 sm:col-span-3 sm:grid-cols-2 lg:grid-cols-3">{model.courses.map((course) => <label key={course.id} className="flex min-h-11 items-center gap-2 border bg-white px-3 text-sm font-bold"><input name={`calendar-homework-${course.id}`} type="checkbox" checked={localPreferences.homeworkCourseIds.includes(course.id)} onChange={(event) => setPreferences({ mode: "custom", homeworkCourseIds: event.target.checked ? [...localPreferences.homeworkCourseIds, course.id] : localPreferences.homeworkCourseIds.filter((id) => id !== course.id) })} />{course.code || course.title} homework</label>)}</div> : null}
        </CardContent>
      </Card>
      <div className="grid gap-2 border-2 bg-white p-3 sm:grid-cols-2">
        <Filter label="Calendar course" value={courseFilter} onChange={setCourseFilter} options={[{ value: "all", label: "All courses" }, ...model.courses.map((course) => ({ value: course.id, label: course.code || course.title }))]} />
        <Filter label="Calendar event type" value={typeFilter} onChange={setTypeFilter} options={[{ value: "all", label: "All event types" }, ...EVENT_TYPES.map((type) => ({ value: type, label: titleCase(type) }))]} />
      </div>
      <button
        type="button"
        aria-expanded={calendarOpen}
        aria-controls="semester-calendar-detail"
        onClick={() => setCalendarOpen((open) => !open)}
        className="flex min-h-12 w-full items-center justify-between border-2 border-fos-ink bg-white px-4 text-left font-bold xl:hidden"
      >
        {calendarOpen ? "Hide calendar grid" : "Show calendar grid"} <span aria-hidden="true">{calendarOpen ? "?" : "+"}</span>
      </button>
      <div className="grid gap-5 xl:grid-cols-[minmax(300px,0.6fr)_minmax(0,1.4fr)]">
        <Card className="order-1 border-2 border-fos-ink/15 shadow-none xl:order-none"><CardHeader><CardTitle>Chronological agenda</CardTitle></CardHeader><CardContent className="max-h-[640px] space-y-2 overflow-y-auto">{agenda.length ? agenda.map((record) => { const course = model.courses.find((item) => item.id === record.courseId); return <article key={record.id} className="border-b border-fos-ink/10 py-3 last:border-0"><div className="flex items-start justify-between gap-3"><div><p className="font-mono text-xs font-bold text-fos-primary">{record.startDate}{record.startTime ? ` / ${record.startTime}` : ""}</p><p className="mt-1 text-sm font-semibold">{record.title}</p><p className="mt-1 text-xs text-muted-foreground">{course?.code || "Course"}</p></div><Badge variant="outline">{record.kind === "reminder" ? <BellRing className="h-3 w-3" /> : null}{record.kind}</Badge></div></article>; }) : <div className="flex flex-col items-center gap-2 border border-dashed p-8 text-center text-sm text-muted-foreground"><AlertTriangle className="h-6 w-6" />Approve valid records or adjust the filters.</div>}</CardContent></Card>
        <Card id="semester-calendar-detail" className={`${calendarOpen ? "block" : "hidden"} order-2 border-2 border-fos-ink/15 shadow-none xl:order-none xl:block`}><CardHeader><CardTitle className="flex items-center gap-2"><CalendarDays className="h-5 w-5 text-fos-primary" />Calendar quality check</CardTitle></CardHeader><CardContent><div className="semester-command-calendar overflow-x-auto overscroll-x-contain"><div className="min-w-[640px]"><FullCalendar plugins={[dayGridPlugin, timeGridPlugin]} initialView="dayGridMonth" events={calendarEvents} height="auto" buttonIcons={false} buttonText={{ prev: "Previous", next: "Next", today: "Today", month: "Month", week: "Week" }} headerToolbar={{ left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek" }} /></div></div></CardContent></Card>
      </div>
    </div>
  );
}

function expandRecord(record: CalendarRecord, model: SemesterCommandCenterBackupV1) {
  const course = model.courses.find((item) => item.id === record.courseId); const color = record.kind === "reminder" ? "#fff7d6" : course?.color || "#006b63";
  const base = { id: record.id, title: record.title, backgroundColor: color, borderColor: record.kind === "reminder" ? "#8a5a0a" : color, textColor: record.kind === "reminder" ? "#5c3b00" : undefined };
  if (record.kind !== "meeting") return [{ ...base, start: record.startTime ? `${record.startDate}T${record.startTime}` : record.startDate, end: record.endTime ? `${record.endDate || record.startDate}T${record.endTime}` : undefined, allDay: record.allDay }];
  if (!record.days?.length || !record.startTime || !record.endTime || !record.recurrenceEndDate) return [];
  const dayIndex: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }; const allowed = new Set(record.days.map((day) => dayIndex[day])); const excluded = new Set(record.exclusionDates || []); const output = [];
  const cursor = new Date(`${record.startDate}T12:00:00Z`); const end = new Date(`${record.recurrenceEndDate}T12:00:00Z`);
  while (cursor <= end) { const date = cursor.toISOString().slice(0, 10); if (allowed.has(cursor.getUTCDay()) && !excluded.has(date)) output.push({ ...base, id: `${record.id}-${date}`, start: `${date}T${record.startTime}`, end: `${date}T${record.endTime}`, allDay: false }); cursor.setUTCDate(cursor.getUTCDate() + 1); }
  return output;
}
function ModeButton({ active, title, detail, onClick }: { active: boolean; title: string; detail: string; onClick: () => void }) { return <button type="button" aria-pressed={active} onClick={onClick} className={`min-h-20 border-2 p-3 text-left ${active ? "border-fos-primary bg-white shadow-[3px_3px_0_rgba(0,107,99,0.14)]" : "border-fos-ink/10 bg-fos-cream"}`}><span className="block font-extrabold">{title}</span><span className="mt-1 block text-xs text-muted-foreground">{detail}</span></button>; }
function Filter({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: Array<{ value: string; label: string }> }) { return <select name={label.toLowerCase().replace(/[^a-z0-9]+/g, "-")} autoComplete="off" aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>; }
function titleCase(value: string): string { return value.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" "); }
