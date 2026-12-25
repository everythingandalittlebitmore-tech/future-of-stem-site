import "server-only";
import type { ContactPayload } from "@/lib/public-site/contact";

const TIMEOUT_MS = 6_000;

/**
 * Optional backup list. When FOS_SHEET_URL is set, every talk and chapter request is also added as a row
 * to a Google Sheet through a small Apps Script. The script and set-up steps are in docs/google-sheet-backup.md.
 * It runs after the visitor has their answer, so a slow or broken sheet never affects the form.
 */
export async function saveToSheet(payload: ContactPayload, status: "sent" | "not sent") {
  const target = process.env.FOS_SHEET_URL?.trim();
  if (!target?.startsWith("https://script.google.com/")) return;
  try {
    const response = await fetch(target, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        type: payload.kind === "school_request" ? "Start a chapter" : "Talk request",
        name: payload.name,
        email: payload.replyEmail,
        school: payload.schoolName,
        message: payload.kind === "school_request" ? payload.schoolRequestNote : payload.visitNotes,
        emailStatus: status,
      }),
    });
    if (!response.ok) console.error(JSON.stringify({ level: "error", message: "Sheet backup rejected", status: response.status }));
  } catch (error) {
    console.error(JSON.stringify({ level: "error", message: "Sheet backup unavailable", error: error instanceof Error ? error.name : "unknown" }));
  }
}
