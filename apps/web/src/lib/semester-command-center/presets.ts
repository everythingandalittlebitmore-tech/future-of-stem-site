import type { SchoolPreset, SchoolPresetTerm, SemesterSettings } from "./types";

export const SCHOOL_PRESETS: SchoolPreset[] = [
  {
    id: "clemson",
    name: "Clemson University",
    shortName: "Clemson",
    timeZone: "America/New_York",
    terms: [{
      id: "fall-2026",
      label: "Fall 2026",
      classesStart: "2026-08-19",
      classesEnd: "2026-12-04",
      finalsStart: "2026-12-07",
      finalsEnd: "2026-12-11",
      noClassDates: ["2026-09-07", "2026-10-12", "2026-10-13", "2026-11-03", "2026-11-25", "2026-11-26", "2026-11-27"],
      scheduleOverrides: [],
      sourceUrl: "https://www.clemson.edu/registrar/academic-resources/academic-calendars.html",
      verifiedAt: "2026-07-15",
    }],
  },
  {
    id: "penn-state",
    name: "Pennsylvania State University",
    shortName: "Penn State",
    timeZone: "America/New_York",
    terms: [{
      id: "fall-2026",
      label: "Fall 2026",
      classesStart: "2026-08-24",
      classesEnd: "2026-12-11",
      finalsStart: "2026-12-14",
      finalsEnd: "2026-12-18",
      noClassDates: ["2026-09-07", "2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27"],
      scheduleOverrides: [],
      sourceUrl: "https://registrar.psu.edu/academic-calendars/2026-27.cfm",
      verifiedAt: "2026-07-15",
    }],
  },
  {
    id: "umass-lowell",
    name: "University of Massachusetts Lowell",
    shortName: "UMass Lowell",
    timeZone: "America/New_York",
    terms: [{
      id: "fall-2026",
      label: "Fall 2026",
      classesStart: "2026-09-01",
      classesEnd: "2026-12-10",
      finalsStart: "2026-12-12",
      finalsEnd: "2026-12-19",
      noClassDates: ["2026-09-07", "2026-10-12", "2026-11-11", "2026-11-25", "2026-11-26", "2026-11-27"],
      scheduleOverrides: [{ date: "2026-10-13", usesWeekday: "Mon", replacesWeekday: "Tue", label: "Monday class schedule" }],
      sourceUrl: "https://www.uml.edu/registrar/calendars/2026-fall-undergrad.aspx",
      verifiedAt: "2026-07-15",
    }],
  },
];

export function schoolPreset(id?: string | null): SchoolPreset {
  return SCHOOL_PRESETS.find((item) => item.id === id) || SCHOOL_PRESETS[0];
}

export function activePresetTerm(preset: SchoolPreset, today = new Date()): SchoolPresetTerm | undefined {
  const date = today.toISOString().slice(0, 10);
  return preset.terms.find((term) => date <= term.finalsEnd) || preset.terms.at(-1);
}

export function settingsFromPreset(preset: SchoolPreset, term = activePresetTerm(preset)): SemesterSettings {
  if (!term) {
    return { schoolId: preset.id, school: preset.name, termName: "", startDate: "", endDate: "", timeZone: preset.timeZone, standardReminderDays: 7, finalReminderDays: 14 };
  }
  return {
    schoolId: preset.id,
    school: preset.name,
    termName: term.label,
    startDate: term.classesStart,
    classesEndDate: term.classesEnd,
    finalsStartDate: term.finalsStart,
    endDate: term.finalsEnd,
    timeZone: preset.timeZone,
    standardReminderDays: 7,
    finalReminderDays: 14,
    noClassDates: term.noClassDates,
    scheduleOverrides: term.scheduleOverrides,
    presetSourceUrl: term.sourceUrl,
    presetVerifiedAt: term.verifiedAt,
  };
}
