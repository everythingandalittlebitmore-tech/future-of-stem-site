import type { AcademicItemKind, ReviewState } from "./types";
import { localDateTimeWithZone } from "./date-time";

const monthMap: Record<string, string> = {
  jan: "01",
  january: "01",
  feb: "02",
  february: "02",
  mar: "03",
  march: "03",
  apr: "04",
  april: "04",
  may: "05",
  jun: "06",
  june: "06",
  jul: "07",
  july: "07",
  aug: "08",
  august: "08",
  sep: "09",
  sept: "09",
  september: "09",
  oct: "10",
  october: "10",
  nov: "11",
  november: "11",
  dec: "12",
  december: "12",
};

const dayNames: Record<string, string> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
};

export type ImportedEventDraft = {
  kind: AcademicItemKind;
  title: string;
  startsAt: string;
  endsAt?: string;
  location?: string;
  notes?: string;
  reviewState: ReviewState;
};

export type ImportedCourseDraft = {
  code: string;
  title: string;
  section?: string;
  credits: number;
  instructor: string;
  confidence: "high" | "medium" | "low";
  meeting?: {
    days: string[];
    startTime: string;
    endTime: string;
    location: string;
  };
  grading: { label: string; weight: number }[];
  materials: string[];
  policies: string[];
  events: ImportedEventDraft[];
  warnings: string[];
};

function cleanText(text: string) {
  return text
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .slice(0, 16_000);
}

function lines(text: string) {
  return cleanText(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function normalizeCourseCode(value: string) {
  const match = value.match(/\b([A-Z]{2,5})\s?(\d{3,4})\b/i);
  return match ? `${match[1].toUpperCase()} ${match[2]}` : "";
}

function inferTitle(allLines: string[], code: string) {
  const sourceLine =
    (code
      ? allLines.find((line) => line.toUpperCase().includes(code.replace(" ", "")) || line.toUpperCase().includes(code))
      : undefined) ??
    allLines[0] ??
    "Imported course draft";
  if (!code) {
    return sourceLine.replace(/^(course|title|name)\s*[:,-]\s*/i, "").trim() || "Imported course draft";
  }
  const compactCode = code.replace(" ", "");
  const withoutCode = sourceLine
    .replace(new RegExp(code.replace(" ", "\\s?"), "i"), "")
    .replace(new RegExp(compactCode, "i"), "")
    .replace(/^(course|title|name)\s*[:,-]\s*/i, "")
    .replace(/[-|:]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return withoutCode || "Imported course draft";
}

function fieldValue(text: string, labels: string[]) {
  for (const label of labels) {
    const match = text.match(new RegExp(`${label}\\s*[:,-]\\s*([^\\n,;]+)`, "i"));
    if (match?.[1]) {
      return match[1].trim();
    }
  }
  return "";
}

function inferSection(text: string) {
  return fieldValue(text, ["section", "sec"]) || undefined;
}

function inferCredits(text: string) {
  const direct = fieldValue(text, ["credits", "credit hours"]);
  const match = (direct || text).match(/\b([0-8](?:\.\d)?)\s*(?:credits?|hrs?|hours?)\b/i);
  return match ? Number(match[1]) : 3;
}

function parseDayTokens(value: string) {
  const days = new Set<string>();
  const lower = value.toLowerCase();

  for (const [longName, shortName] of Object.entries(dayNames)) {
    if (lower.includes(longName)) {
      days.add(shortName);
    }
  }

  if (/\bmwf\b/i.test(value)) {
    ["Mon", "Wed", "Fri"].forEach((day) => days.add(day));
  }
  if (/\bm\s*[/,]\s*w\s*[/,]\s*f\b/i.test(value)) {
    ["Mon", "Wed", "Fri"].forEach((day) => days.add(day));
  }
  if (/\btth\b|\btr\b/i.test(value)) {
    ["Tue", "Thu"].forEach((day) => days.add(day));
  }
  if (/\btu(?:e|es)?\b/i.test(value) || /\btuth\b/i.test(value)) {
    days.add("Tue");
  }
  if (/\bth(?:u|ur|urs)?\b/i.test(value) || /\btuth\b/i.test(value)) {
    days.add("Thu");
  }
  if (/\bmw\b/i.test(value)) {
    ["Mon", "Wed"].forEach((day) => days.add(day));
  }

  return ["Mon", "Tue", "Wed", "Thu", "Fri"].filter((day) => days.has(day));
}

function to24Hour(hourValue: string, minuteValue: string | undefined, period: string | undefined, fallbackPeriod = "") {
  let hour = Number(hourValue);
  const minute = minuteValue ?? "00";
  const normalizedPeriod = (period || fallbackPeriod).toLowerCase();

  if (normalizedPeriod === "pm" && hour < 12) {
    hour += 12;
  }
  if (normalizedPeriod === "am" && hour === 12) {
    hour = 0;
  }

  return `${hour.toString().padStart(2, "0")}:${minute.padStart(2, "0")}`;
}

function inferMeeting(allLines: string[]) {
  const meetingLine = allLines.find((line) =>
    /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*[-–—]\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i.test(line),
  );

  if (!meetingLine) {
    return undefined;
  }

  const timeMatch = meetingLine.match(
    /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*[-–—]\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i,
  );
  if (!timeMatch) {
    return undefined;
  }

  const days = parseDayTokens(meetingLine);
  if (days.length === 0) {
    return undefined;
  }
  const [, startHour, startMinute, startPeriod, endHour, endMinute, endPeriod] = timeMatch;
  const location =
    fieldValue(meetingLine, ["location", "room"]) ||
    meetingLine
      .slice(meetingLine.indexOf(timeMatch[0]) + timeMatch[0].length)
      .replace(/^(at|in|,|-|;)+/i, "")
      .trim();

  return {
    days,
    startTime: to24Hour(startHour, startMinute, startPeriod, endPeriod),
    endTime: to24Hour(endHour, endMinute, endPeriod, startPeriod),
    location: location || "Location needs review",
  };
}

function kindFromTitle(title: string): AcademicItemKind {
  if (/final/i.test(title)) return "final";
  if (/exam|test|midterm/i.test(title)) return "exam";
  if (/project/i.test(title)) return "project";
  if (/prep|study/i.test(title)) return "prep";
  return "assignment";
}

function parseEventDate(line: string) {
  const warnings: string[] = [];
  const namedDateMatch = line.match(
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,\s*(20\d{2}))?/i,
  );
  const numericDateMatch = line.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(20\d{2}))?\b/);
  const isoDateMatch = line.match(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/);

  let year = "2026";
  let month = "";
  let day = "";

  if (namedDateMatch) {
    month = monthMap[namedDateMatch[1].toLowerCase().replace(".", "")];
    day = namedDateMatch[2].padStart(2, "0");
    year = namedDateMatch[3] ?? year;
  } else if (numericDateMatch) {
    month = numericDateMatch[1].padStart(2, "0");
    day = numericDateMatch[2].padStart(2, "0");
    year = numericDateMatch[3] ?? year;
  } else if (isoDateMatch) {
    year = isoDateMatch[1];
    month = isoDateMatch[2].padStart(2, "0");
    day = isoDateMatch[3].padStart(2, "0");
  } else {
    return undefined;
  }

  if (!namedDateMatch?.[3] && !numericDateMatch?.[3] && !isoDateMatch) {
    warnings.push("Year was not found; Fall 2026 was assumed.");
  }

  const timeMatch = line.match(/\b(?:at|@)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  if (!timeMatch) {
    warnings.push("Time was not found; 5:00 PM was assumed.");
  } else if (!timeMatch[3]) {
    warnings.push("AM/PM was not found; PM was assumed.");
  }
  const time = timeMatch ? to24Hour(timeMatch[1], timeMatch[2], timeMatch[3], "pm") : "17:00";

  return { startsAt: localDateTimeWithZone(`${year}-${month}-${day}`, time), warnings };
}

function inferEvents(allLines: string[]) {
  return allLines
    .filter((line) => /exam|final|project|assignment|quiz|due|deadline|checkpoint/i.test(line))
    .map((line) => {
      const parsedDate = parseEventDate(line);
      if (!parsedDate) return undefined;

      const title = line.replace(/\s+/g, " ").slice(0, 96);
      const event: ImportedEventDraft = {
        kind: kindFromTitle(title),
        title,
        startsAt: parsedDate.startsAt,
        notes: [
          "Imported from a small text/CSV file; confirm details before exporting.",
          ...parsedDate.warnings,
        ].join(" "),
        reviewState: "needs_review" as const,
      };
      return event;
    })
    .filter((event): event is ImportedEventDraft => event !== undefined)
    .slice(0, 12);
}

function inferGrading(allLines: string[]) {
  return allLines
    .flatMap((line) => Array.from(line.matchAll(/([A-Za-z][A-Za-z ]{2,28})\s*(?:-|:)?\s*(\d{1,3})%/g)))
    .map((match) => ({ label: match[1].trim(), weight: Number(match[2]) }))
    .filter((item) => item.weight > 0 && item.weight <= 100)
    .slice(0, 8);
}

function inferMaterials(allLines: string[]) {
  const materialLines = allLines.filter((line) =>
    /textbook|required materials?|calculator|software|notebook|lab manual|materials?/i.test(line),
  );

  return materialLines
    .flatMap((line) =>
      line
        .replace(/^(required\s+)?materials?\s*[:,-]\s*/i, "")
        .split(/;|\u2022|\s-\s/)
        .map((part) => part.trim()),
    )
    .filter((item) => item.length >= 3 && item.length <= 120)
    .slice(0, 8);
}

function inferPolicies(allLines: string[]) {
  const policyLines = allLines.filter((line) =>
    /attendance|late work|make-?up|accommodation|office hours|academic integrity|collaboration|policy|drop/i.test(line),
  );

  return policyLines
    .map((line) => line.replace(/\s+/g, " ").slice(0, 160))
    .filter(Boolean)
    .slice(0, 8);
}

function confidenceLevel(input: { code: string; meeting?: unknown; events: ImportedEventDraft[]; warnings: string[] }) {
  const score =
    (input.code ? 1 : 0) +
    (input.meeting ? 1 : 0) +
    (input.events.length > 0 ? 1 : 0) -
    Math.min(input.warnings.length, 2) * 0.5;

  if (score >= 2.5) return "high" as const;
  if (score >= 1.5) return "medium" as const;
  return "low" as const;
}

export function parseCourseImportText(text: string): ImportedCourseDraft {
  const allLines = lines(text);
  const joined = allLines.join("\n");
  const code = normalizeCourseCode(joined);
  const title = inferTitle(allLines, code);
  const meeting = inferMeeting(allLines);
  const events = inferEvents(allLines);
  const warnings: string[] = [];

  if (!code) {
    warnings.push("Course code was not detected.");
  }
  if (!meeting) {
    warnings.push("Meeting pattern was not detected.");
  } else if (meeting.days.length === 0) {
    warnings.push("Meeting time was detected, but days need review.");
  }

  const policies = inferPolicies(allLines);
  const materials = inferMaterials(allLines);

  return {
    code,
    title,
    section: inferSection(joined),
    credits: inferCredits(joined),
    instructor: fieldValue(joined, ["instructor", "professor", "faculty"]),
    meeting,
    grading: inferGrading(allLines),
    materials,
    policies: [
      ...policies,
      "Extracted from syllabus-like text; review details before exporting.",
      "Raw imported file text is not stored after draft extraction.",
    ],
    events,
    warnings,
    confidence: confidenceLevel({ code, meeting, events, warnings }),
  };
}
