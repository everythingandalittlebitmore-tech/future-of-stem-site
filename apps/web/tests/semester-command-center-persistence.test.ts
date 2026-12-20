// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import {
  clearSemesterData,
  loadPreferences,
  savePreferences,
} from "@/lib/semester-command-center/persistence";
import type { SemesterSettings } from "@/lib/semester-command-center/types";

const settings: SemesterSettings = {
  schoolId: "custom",
  school: "Saved Preference University",
  termName: "Spring 2027",
  startDate: "2027-01-11",
  classesEndDate: "2027-04-30",
  finalsStartDate: "2027-05-03",
  endDate: "2027-05-07",
  timeZone: "America/New_York",
  standardReminderDays: 7,
  finalReminderDays: 14,
  noClassDates: ["2027-03-15"],
  scheduleOverrides: [{
    date: "2027-02-16",
    usesWeekday: "Mon",
    replacesWeekday: "Tue",
    label: "Monday schedule",
  }],
  presetSourceUrl: "https://example.edu/academic-calendar",
  presetVerifiedAt: "2026-07-26",
};

describe("Semester Command Center preference persistence", () => {
  afterEach(() => clearSemesterData());

  it("restores the harmless editable semester settings without changing storage keys", () => {
    expect(savePreferences(settings)).toEqual({ status: "saved" });
    expect(loadPreferences()).toEqual(settings);
  });
});
