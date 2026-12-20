// @vitest-environment jsdom

import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AiImportCard } from "@/components/semester-command-center/ai-import-card";
import { buildCalendarRecords } from "@/lib/semester-command-center/calendar-records";
import {
  hasBlockingEventIssues,
  hasBlockingMeetingIssues,
  normalizeWeekday,
  refreshIssues,
} from "@/lib/semester-command-center/review";
import { MAX_AI_IMPORT_BYTES } from "@/lib/semester-command-center/schema";
import { buildSemesterModel } from "./fixtures/semester-command-center/model";

describe("Semester Command Center integration guards", () => {
  it("rejects an oversized JSON file before reading its contents", () => {
    const onFileError = vi.fn();
    const text = vi.fn();
    render(React.createElement(AiImportCard, {
      value: "",
      mode: "gemini",
      partCount: 1,
      importedPartCount: 0,
      onChange: vi.fn(),
      onImport: vi.fn(),
      onFileError,
    }));

    const input = screen.getByLabelText("Choose JSON File") as HTMLInputElement;
    Object.defineProperty(input, "files", {
      configurable: true,
      value: [{ size: MAX_AI_IMPORT_BYTES + 1, text }],
    });
    fireEvent.change(input);

    expect(text).not.toHaveBeenCalled();
    expect(onFileError).toHaveBeenCalledWith(expect.stringMatching(/5 MB safety limit/i));
  });

  it("blocks generic approval for duplicates, conflicts, and invalid meetings", () => {
    const base = buildSemesterModel();
    const duplicate = {
      ...base.events[0],
      id: "event-duplicate",
      approval: "draft" as const,
    };
    const reversedMeeting = {
      ...base.courses[0].meetings[0],
      startTime: "12:00",
      endTime: "11:00",
    };
    const model = refreshIssues({
      ...base,
      courses: [{ ...base.courses[0], meetings: [reversedMeeting] }],
      events: [
        { ...base.events[0], approval: "draft" },
        duplicate,
      ],
    });

    expect(hasBlockingEventIssues(model, base.events[0].id)).toBe(true);
    expect(hasBlockingMeetingIssues(model, reversedMeeting.id)).toBe(true);
  });

  it("never exports a structurally invalid meeting even if its issue was marked resolved", () => {
    const base = buildSemesterModel();
    const reversedMeeting = {
      ...base.courses[0].meetings[0],
      startTime: "12:00",
      endTime: "11:00",
    };
    const refreshed = refreshIssues({
      ...base,
      courses: [{ ...base.courses[0], meetings: [reversedMeeting] }],
    });
    const model = {
      ...refreshed,
      issues: refreshed.issues.map((issue) => ({ ...issue, resolved: true })),
    };

    expect(buildCalendarRecords(model).some((record) => record.sourceId === reversedMeeting.id)).toBe(false);
  });

  it("normalizes common weekday names and rejects unknown values", () => {
    expect(normalizeWeekday("Monday")).toBe("Mon");
    expect(normalizeWeekday("TH")).toBe("Thu");
    expect(normalizeWeekday("Funday")).toBeUndefined();
  });
});
