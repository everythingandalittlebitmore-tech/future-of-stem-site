"use client";

import { BookOpenCheck, CalendarDays, CircleAlert, Gauge, GraduationCap } from "lucide-react";
import { includedEvents } from "@/lib/semester-command-center/calendar-records";
import { sourceReferenceLabel, verificationItems } from "@/lib/semester-command-center/packet-view-model";
import type { SemesterCommandCenterBackupV1 } from "@/lib/semester-command-center/types";

export function PacketPreview({ model }: { model: SemesterCommandCenterBackupV1 }) {
  const events = includedEvents(model).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const verification = verificationItems(model);
  const weeks = busiestWeeks(events).slice(0, 3);
  return (
    <article className="mx-auto max-w-[850px] bg-white text-fos-ink shadow-[0_18px_60px_rgba(22,33,31,0.14)] print:shadow-none">
      <header className="border-b-8 border-fos-primary bg-fos-cream px-6 py-10 sm:px-10">
        <p className="fos-eyebrow text-fos-primary">Future of STEM / Semester Command Center</p>
        <h2 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">{model.semester.termName || "Semester reference packet"}</h2>
        <p className="mt-3 text-lg text-fos-ink/70">{model.semester.school || "School not specified"}</p>
        <p className="mt-6 font-mono text-sm font-bold">{model.semester.startDate} - {model.semester.endDate} / {model.semester.timeZone}</p>
      </header>
      <div className="space-y-9 px-6 py-8 sm:px-10">
        <section><h3 className="flex items-center gap-2 text-2xl font-extrabold"><Gauge className="h-5 w-5 text-fos-primary" aria-hidden="true" />Semester briefing</h3><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"><Metric label="Courses" value={model.courses.length} /><Metric label="Class patterns" value={model.courses.flatMap((course) => course.meetings).length} /><Metric label="Included deadlines" value={events.length} /><Metric label="Verify" value={verification.length} /></div>{weeks.length ? <div className="mt-5 border-2 border-fos-gold/40 bg-fos-gold/10 p-4"><p className="font-extrabold">Busiest weeks</p><p className="mt-2 text-sm">{weeks.map(([label, count]) => `${label}: ${count}`).join(" / ")}</p></div> : null}</section>
        <section><h3 className="flex items-center gap-2 text-2xl font-extrabold"><CalendarDays className="h-5 w-5 text-fos-primary" />Weekly class schedule</h3><div className="mt-4 grid gap-3 sm:grid-cols-2">{model.courses.map((course) => <div key={course.id} className="border-l-4 bg-fos-cream p-4" style={{ borderLeftColor: course.color }}><p className="font-bold">{course.code} {course.title}</p>{course.meetings.length ? course.meetings.map((meeting) => <p key={meeting.id} className="mt-2 text-sm">{meeting.days.join("/")} {meeting.startTime}-{meeting.endTime}{meeting.location ? ` / ${meeting.location}` : ""}</p>) : <p className="mt-2 text-sm text-muted-foreground">Meeting pattern unresolved.</p>}</div>)}</div></section>
        <section><h3 className="flex items-center gap-2 text-2xl font-extrabold"><BookOpenCheck className="h-5 w-5 text-fos-primary" aria-hidden="true" />Included deadlines</h3><p className="mt-2 text-sm text-muted-foreground">Classes and every approved non-homework event are included by default. Homework appears only when enabled.</p><div className="mt-4">{events.map((event) => { const course = model.courses.find((item) => item.id === event.courseId); return <div key={event.id} className="grid grid-cols-[6.5rem_1fr] gap-3 border-b py-3 text-sm"><strong className="font-mono text-fos-primary">{event.startDate}</strong><span className="min-w-0 break-words">{course?.code || "Course"}: {event.title} <span className="text-muted-foreground">({event.type}{event.startTime ? ` / ${event.startTime}` : ""})</span>{event.sourceReferences.length ? <span className="mt-1 block text-xs text-muted-foreground">Sources: {event.sourceReferences.map(sourceReferenceLabel).join("; ")}</span> : <span className="mt-1 block text-xs text-fos-red">Source needs verification</span>}</span></div>; })}</div></section>
        <section><h3 className="flex items-center gap-2 text-2xl font-extrabold"><GraduationCap className="h-5 w-5 text-fos-primary" />Course profiles</h3><div className="mt-4 space-y-4">{model.courses.map((course) => <div key={course.id} className="border-2 border-fos-ink/10 p-5"><h4 className="font-extrabold">{course.code} {course.title}</h4>{course.instructors.map((instructor) => <p key={instructor.name} className="mt-2 text-sm">{instructor.name}{instructor.email ? ` / ${instructor.email}` : ""}{instructor.officeHours ? ` / Office hours: ${instructor.officeHours}` : ""}</p>)}{course.gradingCategories.length ? <p className="mt-2 text-sm"><strong>Grading:</strong> {course.gradingCategories.map((item) => `${item.label}${item.weight !== undefined ? ` ${item.weight}%` : ""}`).join("; ")}</p> : null}{course.policies.slice(0, 3).map((policy) => <p key={policy} className="mt-2 text-sm"><strong>Policy:</strong> {policy}</p>)}</div>)}</div></section>
        <section><h3 className="flex items-center gap-2 text-2xl font-extrabold"><CircleAlert className="h-5 w-5 text-fos-red" aria-hidden="true" />Verification appendix</h3>{verification.length ? <ul className="mt-4 list-disc space-y-2 pl-5 text-sm">{verification.map((item) => <li key={item.key}><strong>{item.title}:</strong> {item.detail}</li>)}</ul> : <p className="mt-4 text-sm text-muted-foreground">No unresolved notes remain.</p>}</section>
        <footer className="border-t pt-5 text-xs leading-5 text-muted-foreground">Generated {new Date(model.generatedAt).toLocaleDateString("en-US")}. Verify critical information against official course and university sources.</footer>
      </div>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: number }) { return <div className="border bg-fos-cream p-3"><p className="text-2xl font-extrabold text-fos-primary">{value}</p><p className="text-xs text-muted-foreground">{label}</p></div>; }
function busiestWeeks(events: Array<{ startDate: string }>): Array<[string, number]> { const counts = new Map<string, number>(); for (const event of events) { const date = new Date(`${event.startDate}T12:00:00Z`); date.setUTCDate(date.getUTCDate() - date.getUTCDay()); const label = `Week of ${date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}`; counts.set(label, (counts.get(label) || 0) + 1); } return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]); }
