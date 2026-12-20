import { createEvents, type DateTime, type EventAttributes } from "ics";
import { buildCalendarRecords } from "./calendar-records";
import type { CalendarRecord, SemesterCommandCenterBackupV1 } from "./types";

const productId = "futureofstem.org/semester-command-center";
const dayCodes: Record<string, { code: string; index: number }> = {
  Mon: { code: "MO", index: 1 }, Tue: { code: "TU", index: 2 }, Wed: { code: "WE", index: 3 }, Thu: { code: "TH", index: 4 }, Fri: { code: "FR", index: 5 }, Sat: { code: "SA", index: 6 }, Sun: { code: "SU", index: 0 },
};

export function generateIcs(model: SemesterCommandCenterBackupV1): string {
  const attributes = buildCalendarRecords(model, true).map((record) => recordToIcs(model, record)).filter((item): item is EventAttributes => Boolean(item));
  const { error, value } = createEvents(attributes, { calName: `${model.semester.termName} - Future of STEM`, productId });
  if (error) throw error;
  const stamp = icsTimestamp(model.generatedAt);
  return (value || "")
    .replace("BEGIN:VCALENDAR", `BEGIN:VCALENDAR\r\nX-WR-TIMEZONE:${escapeHeader(model.semester.timeZone)}`)
    .replace(/^DTSTAMP:.*$/gm, `DTSTAMP:${stamp}`);
}

export function generateJson(model: SemesterCommandCenterBackupV1): string { return JSON.stringify({ ...model, generatedAt: new Date().toISOString() }, null, 2); }

export async function generateSemesterZip(model: SemesterCommandCenterBackupV1): Promise<Blob> {
  const [{ zipSync, strToU8 }, { generatePacketPdf }] = await Promise.all([import("fflate"), import("./pdf")]);
  const pdfBlob = await generatePacketPdf(model); const safeTerm = fileSafe(model.semester.termName || "semester");
  const zipped = zipSync({
    [`${safeTerm}-reference-packet.pdf`]: new Uint8Array(await pdfBlob.arrayBuffer()),
    [`${safeTerm}-calendar.ics`]: strToU8(generateIcs(model)),
    [`${safeTerm}-backup.json`]: strToU8(generateJson(model)),
  }, { level: 6 });
  return new Blob([zipped.slice().buffer], { type: "application/zip" });
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = fileName;
  document.body.appendChild(anchor); anchor.click(); anchor.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function downloadText(content: string, fileName: string, type: string): void { downloadBlob(new Blob([content], { type }), fileName); }

function recordToIcs(model: SemesterCommandCenterBackupV1, record: CalendarRecord): EventAttributes | undefined {
  const common = {
    uid: `${record.id}@futureofstem.org`, productId, title: record.title, description: record.description,
    location: record.location, status: "CONFIRMED" as const, busyStatus: record.busy ? "BUSY" as const : "FREE" as const,
    created: createdAt(model),
  };
  if (record.kind === "meeting") {
    if (!record.startTime || !record.endTime || !record.days?.length || !record.recurrenceEndDate) return undefined;
    const first = firstOccurrence(record.startDate, record.recurrenceEndDate, record.days); if (!first) return undefined;
    const byDay = record.days.map((day) => dayCodes[day]?.code).filter(Boolean).join(",");
    const until = record.recurrenceEndDate.replace(/-/g, "") + "T235959";
    return {
      ...common,
      start: localParts(first, record.startTime), end: localParts(first, record.endTime),
      startInputType: "local", startOutputType: "local", endInputType: "local", endOutputType: "local",
      recurrenceRule: `FREQ=WEEKLY;BYDAY=${byDay};UNTIL=${until}`,
      ...(record.exclusionDates?.length ? { exclusionDates: record.exclusionDates.map((date) => localParts(date, record.startTime!)) } : {}),
    } as EventAttributes;
  }
  if (record.allDay) return { ...common, start: dateOnly(record.startDate), end: dateOnly(addDateDays(record.endDate || record.startDate, 1)) };
  if (!record.startTime || !record.endTime) return undefined;
  const alarms = record.kind === "event" && record.reminderDaysBefore && record.reminderDaysBefore > 0
    ? [{ action: "display" as const, description: `${record.title} is in ${record.reminderDaysBefore} days.`, trigger: { days: record.reminderDaysBefore, before: true } }]
    : undefined;
  return {
    ...common, alarms,
    start: zonedDateTime(record.startDate, record.startTime, model.semester.timeZone),
    end: zonedDateTime(record.endDate || record.startDate, record.endTime, model.semester.timeZone),
    startInputType: "utc", startOutputType: "utc", endInputType: "utc", endOutputType: "utc",
  };
}

export function zonedDateTime(date: string, time: string, timeZone: string): [number, number, number, number, number] {
  const [year, month, day] = dateOnly(date); const [hour, minute] = time.split(":").map(Number); const desiredUtc = Date.UTC(year, month - 1, day, hour, minute); let guess = desiredUtc;
  for (let attempt = 0; attempt < 3; attempt += 1) { const parts = zonedParts(new Date(guess), timeZone); const represented = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute); const correction = desiredUtc - represented; if (!correction) break; guess += correction; }
  const result = new Date(guess); return [result.getUTCFullYear(), result.getUTCMonth() + 1, result.getUTCDate(), result.getUTCHours(), result.getUTCMinutes()];
}
function zonedParts(value: Date, timeZone: string): { year: number; month: number; day: number; hour: number; minute: number } { const formatter = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }); return Object.fromEntries(formatter.formatToParts(value).filter((part) => part.type !== "literal").map((part) => [part.type, Number(part.value)])) as { year: number; month: number; day: number; hour: number; minute: number }; }
function createdAt(model: SemesterCommandCenterBackupV1): DateTime { const date = new Date(model.generatedAt); return [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), date.getUTCHours(), date.getUTCMinutes()]; }
function icsTimestamp(value: string): string { return new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z"); }
function dateOnly(value: string): [number, number, number] { return value.split("-").map(Number) as [number, number, number]; }
function localParts(date: string, time: string): [number, number, number, number, number] { const [y, m, d] = dateOnly(date); const [h, min] = time.split(":").map(Number); return [y, m, d, h, min]; }
function addDateDays(value: string, amount: number): string { const date = parseDate(value); date.setUTCDate(date.getUTCDate() + amount); return formatDate(date); }
function parseDate(value: string): Date { const [y, m, d] = dateOnly(value); return new Date(Date.UTC(y, m - 1, d)); }
function formatDate(value: Date): string { return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, "0")}-${String(value.getUTCDate()).padStart(2, "0")}`; }
function indexes(days: string[]): Set<number> { return new Set(days.map((day) => dayCodes[day]?.index).filter((value): value is number => value !== undefined)); }
function firstOccurrence(start: string, end: string, days: string[]): string | undefined { const allowed = indexes(days); const cursor = parseDate(start); const finish = parseDate(end); while (cursor <= finish) { if (allowed.has(cursor.getUTCDay())) return formatDate(cursor); cursor.setUTCDate(cursor.getUTCDate() + 1); } }
function fileSafe(value: string): string { return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "semester"; }
function escapeHeader(value: string): string { return value.replace(/[\r\n]/g, ""); }


