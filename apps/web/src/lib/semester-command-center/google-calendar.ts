import { buildCalendarRecords } from "./calendar-records";
import { stableId } from "./schema";
import type { CalendarRecord, GoogleCalendarSyncResult, SemesterCommandCenterBackupV1 } from "./types";

const SCOPE = "https://www.googleapis.com/auth/calendar.app.created";
const API = "https://www.googleapis.com/calendar/v3";

interface TokenResponse { access_token?: string; error?: string; error_description?: string }
interface GoogleTokenClient { requestAccessToken(options?: { prompt?: string }): void }
declare global { interface Window { google?: { accounts: { oauth2: { initTokenClient(options: { client_id: string; scope: string; callback: (response: TokenResponse) => void }): GoogleTokenClient } } } } }

export async function syncGoogleCalendar(model: SemesterCommandCenterBackupV1, onProgress?: (message: string) => void): Promise<GoogleCalendarSyncResult> {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID;
  if (!clientId) throw new Error("Google Calendar direct add is not configured on this build. Download the ICS file and use Google Calendar Settings > Import & export.");
  onProgress?.("Connecting to Google Calendar..."); const token = await requestToken(clientId);
  const semesterId = stableId(`${model.semester.school}:${model.semester.termName}:${model.semester.startDate}`);
  const storageKey = `fos-google-calendar-${semesterId}`; let calendarId = localStorage.getItem(storageKey) || "";
  if (calendarId && !(await api(token, `/calendars/${encodeURIComponent(calendarId)}`, { allow404: true }))) calendarId = "";
  if (!calendarId) {
    onProgress?.("Creating a separate semester calendar...");
    const created = await api(token, "/calendars", { method: "POST", body: { summary: `${model.semester.school} - ${model.semester.termName} - Future of STEM`, timeZone: model.semester.timeZone, description: "Reviewed semester calendar created by Future of STEM Semester Command Center." } }) as { id: string };
    calendarId = created.id; localStorage.setItem(storageKey, calendarId);
  }
  const records = buildCalendarRecords(model, true); const expectedIds = new Set(records.map(googleEventId));
  const existing = await api(token, `/calendars/${encodeURIComponent(calendarId)}/events?singleEvents=false&maxResults=2500&privateExtendedProperty=${encodeURIComponent(`fosSemesterId=${semesterId}`)}`) as { items?: Array<{ id: string }> };
  let removed = 0;
  for (const item of existing.items || []) if (!expectedIds.has(item.id)) { await api(token, `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(item.id)}`, { method: "DELETE" }); removed += 1; }
  let created = 0; let updated = 0; const skipped = 0; const failed: GoogleCalendarSyncResult["failed"] = [];
  for (let index = 0; index < records.length; index += 1) {
    const record = records[index]; const eventId = googleEventId(record); onProgress?.(`Adding ${index + 1} of ${records.length}: ${record.title}`);
    try {
      const path = `/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`; const found = await api(token, path, { allow404: true }); const body = googleEvent(record, model, semesterId);
      if (found) { await api(token, path, { method: "PUT", body }); updated += 1; }
      else { await api(token, `/calendars/${encodeURIComponent(calendarId)}/events`, { method: "POST", body: { ...body, id: eventId } }); created += 1; }
    } catch (error) { failed.push({ id: record.id, message: error instanceof Error ? error.message : "Google Calendar rejected this record." }); }
  }
  return { calendarId, calendarUrl: `https://calendar.google.com/calendar/u/0/r?cid=${encodeURIComponent(calendarId)}`, created, updated, removed, skipped, failed };
}

async function requestToken(clientId: string): Promise<string> {
  await loadGoogleScript();
  return new Promise((resolve, reject) => {
    const client = window.google!.accounts.oauth2.initTokenClient({ client_id: clientId, scope: SCOPE, callback: (response) => response.access_token ? resolve(response.access_token) : reject(new Error(response.error_description || response.error || "Google authorization was cancelled.")) });
    client.requestAccessToken({ prompt: "consent" });
  });
}
function loadGoogleScript(): Promise<void> {
  if (window.google?.accounts.oauth2) return Promise.resolve();
  return new Promise((resolve, reject) => { const existing = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]'); if (existing) { existing.addEventListener("load", () => resolve(), { once: true }); existing.addEventListener("error", () => reject(new Error("Google sign-in could not load.")), { once: true }); return; } const script = document.createElement("script"); script.src = "https://accounts.google.com/gsi/client"; script.async = true; script.onload = () => resolve(); script.onerror = () => reject(new Error("Google sign-in could not load.")); document.head.appendChild(script); });
}
async function api(
  token: string,
  path: string,
  options: { method?: string; body?: unknown; allow404?: boolean } = {},
): Promise<unknown> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12_000);
    try {
      const response = await fetch(`${API}${path}`, {
        method: options.method || "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          ...(options.body ? { "Content-Type": "application/json" } : {}),
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });
      if (response.status === 404 && options.allow404) return undefined;
      if (response.status === 204) return {};
      if (response.ok) return response.json();
      if ((response.status === 429 || response.status >= 500) && attempt < 2) {
        await new Promise((resolve) => window.setTimeout(resolve, 400 * (attempt + 1)));
        continue;
      }
      const detail = await response.json().catch(() => ({})) as { error?: { message?: string } };
      throw new Error(detail.error?.message || `Google Calendar request failed (${response.status}).`);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        if (attempt < 2) continue;
        throw new Error("Google Calendar did not respond in time. Download the ICS file and try the direct connection later.");
      }
      if (attempt < 2 && error instanceof TypeError) continue;
      throw error;
    } finally {
      window.clearTimeout(timeout);
    }
  }
  throw new Error("Google Calendar could not be reached. Download the ICS file and try again later.");
}
function googleEventId(record: CalendarRecord): string { return `fos${stableId(record.id).replace("scc_", "")}`; }
function googleEvent(record: CalendarRecord, model: SemesterCommandCenterBackupV1, semesterId: string) {
  const base = { summary: record.title, description: record.description, location: record.location, transparency: record.busy ? "opaque" : "transparent", extendedProperties: { private: { fosSemesterId: semesterId, fosRecordId: record.id } } };
  if (record.allDay) return { ...base, start: { date: record.startDate }, end: { date: addDays(record.endDate || record.startDate, 1) } };
  const start = { dateTime: `${record.startDate}T${record.startTime}:00`, timeZone: model.semester.timeZone }; const end = { dateTime: `${record.endDate || record.startDate}T${record.endTime}:00`, timeZone: model.semester.timeZone };
  if (record.kind !== "meeting" || !record.days?.length || !record.recurrenceEndDate) return { ...base, start, end };
  const codes: Record<string, string> = { Mon: "MO", Tue: "TU", Wed: "WE", Thu: "TH", Fri: "FR", Sat: "SA", Sun: "SU" }; const recurrence = [`RRULE:FREQ=WEEKLY;BYDAY=${record.days.map((day) => codes[day]).filter(Boolean).join(",")};UNTIL=${record.recurrenceEndDate.replace(/-/g, "")}T235959Z`, ...(record.exclusionDates || []).map((date) => `EXDATE;TZID=${model.semester.timeZone}:${date.replace(/-/g, "")}T${record.startTime!.replace(":", "")}00`)];
  return { ...base, start, end, recurrence };
}
function addDays(value: string, amount: number): string { const date = new Date(`${value}T12:00:00Z`); date.setUTCDate(date.getUTCDate() + amount); return date.toISOString().slice(0, 10); }

