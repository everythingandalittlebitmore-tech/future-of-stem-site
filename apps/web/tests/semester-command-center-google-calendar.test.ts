import { afterEach, describe, expect, it, vi } from "vitest";
import { syncGoogleCalendar } from "@/lib/semester-command-center/google-calendar";
import { buildSemesterModel } from "./fixtures/semester-command-center/model";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Google Calendar direct sync", () => {
  it("reports the ICS fallback when direct sync is not configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID", "");
    await expect(syncGoogleCalendar(buildSemesterModel())).rejects.toThrow(/not configured.*ICS/i);
  });

  it("creates a separate calendar when an OAuth client is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID", "test-client.apps.googleusercontent.com");
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });
    vi.stubGlobal("window", googleWindow((callback) => callback({ access_token: "access-token" })));
    const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/calendars") && init?.method === "POST") return jsonResponse({ id: "semester-calendar" });
      if (url.includes("/calendars/semester-calendar/events?")) return jsonResponse({ items: [] });
      return new Response("Not found", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);
    const progress = vi.fn();
    const model = { ...buildSemesterModel(), courses: [], events: [], issues: [] };

    const result = await syncGoogleCalendar(model, progress);

    expect(result).toMatchObject({ calendarId: "semester-calendar", created: 0, updated: 0, removed: 0, failed: [] });
    expect(result.calendarUrl).toContain("semester-calendar");
    expect(progress).toHaveBeenCalledWith("Creating a separate semester calendar...");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(Array.from(store.values())).toEqual(["semester-calendar"]);
  });

  it("surfaces a configured OAuth rejection without calling the Calendar API", async () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID", "test-client.apps.googleusercontent.com");
    vi.stubGlobal("window", googleWindow((callback) => callback({ error: "access_denied", error_description: "Student cancelled Google authorization." })));
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(syncGoogleCalendar(buildSemesterModel())).rejects.toThrow("Student cancelled Google authorization.");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

function googleWindow(resolveToken: (callback: (response: { access_token?: string; error?: string; error_description?: string }) => void) => void) {
  return {
    setTimeout,
    clearTimeout,
    google: {
      accounts: {
        oauth2: {
          initTokenClient: ({ callback }: { callback: (response: { access_token?: string; error?: string; error_description?: string }) => void }) => ({
            requestAccessToken: () => resolveToken(callback),
          }),
        },
      },
    },
  };
}

function jsonResponse(value: unknown): Response {
  return new Response(JSON.stringify(value), { status: 200, headers: { "content-type": "application/json" } });
}
