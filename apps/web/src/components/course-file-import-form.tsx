"use client";

import { useMemo, useState } from "react";
import { CalendarDays, ClipboardList, FileText, Sparkles, UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { parseCourseImportText, type ImportedCourseDraft } from "@/lib/semester/import-text";
import { courseFileImportPolicy, isAllowedCourseImportFile } from "@/lib/uploads/policy";
import { importCourseDraftsAction } from "@/server/actions";

type DraftItem = {
  id: string;
  sourceName: string;
  sourceType: "file" | "paste" | "sample";
  draft: ImportedCourseDraft;
};

type ImportState =
  | { status: "idle"; drafts: DraftItem[] }
  | { status: "error"; message: string; drafts: DraftItem[] }
  | { status: "extracting"; drafts: DraftItem[] }
  | { status: "ready"; drafts: DraftItem[] };

type ExtractResponse =
  | {
      items: Array<{
        sourceName: string;
        sourceType: "file";
        draft: ImportedCourseDraft;
      }>;
    }
  | { error: string };

const sampleSyllabi = [
  {
    name: "sample-chem-1010.txt",
    text: `CHEM 1010 - General Chemistry
Instructor: Dr. Chen
Credits: 4
MWF 10:10-11:00 Hunter Hall
Required materials: Lab manual; scientific calculator
Grading: Exams 45%, Homework 20%, Labs 20%, Final 15%
Attendance policy: Lab attendance is required.
Exam 1 September 21 at 10:10am
Lab report due October 6 at 5pm
Final exam December 10 at 8am`,
  },
  {
    name: "sample-biol-1100.txt",
    text: `BIOL 1100 - Principles of Biology
Instructor: Professor Alvarez
Credits: 3
Tue/Thu 09:30-10:45 Long Hall
Required materials: Biology lab notebook
Grading: Quizzes 15%, Lab reports 25%, Midterm 25%, Final 35%
Late work policy: Late assignments lose 10% per day.
Quiz 1 September 9 at 9:30am
Lab report due October 14 at 5pm
Final project due November 20 at 5pm`,
  },
];

function confidenceLabel(confidence: ImportedCourseDraft["confidence"]) {
  if (confidence === "high") return "High confidence";
  if (confidence === "medium") return "Medium confidence";
  return "Low confidence";
}

function draftId(sourceName: string) {
  return `${sourceName}-${Math.random().toString(36).slice(2, 8)}`;
}

function summarizeDrafts(drafts: DraftItem[]) {
  return {
    courses: drafts.length,
    dates: drafts.reduce((count, item) => count + item.draft.events.length, 0),
    grading: drafts.reduce((count, item) => count + item.draft.grading.length, 0),
    warnings: drafts.reduce((count, item) => count + item.draft.warnings.length, 0),
  };
}

function formatDraftDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function CourseFileImportForm() {
  const [state, setState] = useState<ImportState>({ status: "idle", drafts: [] });
  const [pastedText, setPastedText] = useState("");
  const draftsJson = useMemo(
    () =>
      JSON.stringify(
        state.drafts.map((item) => ({
          sourceName: item.sourceName,
          sourceType: item.sourceType,
          draft: item.draft,
        })),
      ),
    [state.drafts],
  );
  const summary = summarizeDrafts(state.drafts);

  function setDrafts(drafts: DraftItem[]) {
    setState(drafts.length > 0 ? { status: "ready", drafts } : { status: "idle", drafts: [] });
  }

  function appendDraft(sourceName: string, sourceType: DraftItem["sourceType"], text: string) {
    const nextDraft: DraftItem = {
      id: draftId(sourceName),
      sourceName,
      sourceType,
      draft: parseCourseImportText(text),
    };
    setDrafts([...state.drafts, nextDraft].slice(0, 10));
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).slice(0, 10);
    if (files.length === 0) {
      setState({ status: "idle", drafts: [] });
      return;
    }

    const rejected = files.find((file) => !isAllowedCourseImportFile(file));
    if (rejected) {
      setState({
        status: "error",
        message: `${rejected.name} could not be read. Choose PDF, DOCX, TXT, MD, or CSV files under ${
          courseFileImportPolicy.maxBytes / 1024 / 1024
        } MB.`,
        drafts: state.drafts,
      });
      return;
    }

    setState({ status: "extracting", drafts: state.drafts });

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    try {
      const response = await fetch("/api/courses/extract", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json()) as ExtractResponse;

      if (!response.ok || "error" in payload) {
        setState({
          status: "error",
          message: "error" in payload ? payload.error : "The syllabus files could not be extracted.",
          drafts: state.drafts,
        });
        return;
      }

      const imported = payload.items.map((item) => ({
        id: draftId(item.sourceName),
        sourceName: item.sourceName,
        sourceType: item.sourceType,
        draft: item.draft,
      }));
      setDrafts([...state.drafts, ...imported].slice(0, 10));
    } catch {
      setState({
        status: "error",
        message: "The extraction service did not respond. Paste syllabus text as a fallback and try again.",
        drafts: state.drafts,
      });
    }
  }

  function handlePastePreview() {
    if (pastedText.trim().length < 12) {
      setState({ status: "error", message: "Paste at least a few syllabus lines before previewing.", drafts: state.drafts });
      return;
    }
    appendDraft("pasted-syllabus.txt", "paste", pastedText);
  }

  function handleSample() {
    setPastedText(sampleSyllabi[0].text);
    setDrafts(
      sampleSyllabi.map((sample) => ({
        id: draftId(sample.name),
        sourceName: sample.name,
        sourceType: "sample",
        draft: parseCourseImportText(sample.text),
      })),
    );
  }

  function removeDraft(id: string) {
    setDrafts(state.drafts.filter((item) => item.id !== id));
  }

  function removeDraftEvent(draftIdValue: string, eventIndex: number) {
    setDrafts(
      state.drafts.map((item) =>
        item.id === draftIdValue
          ? {
              ...item,
              draft: {
                ...item.draft,
                events: item.draft.events.filter((_, index) => index !== eventIndex),
              },
            }
          : item,
      ),
    );
  }

  function removeDraftGrading(draftIdValue: string, gradingIndex: number) {
    setDrafts(
      state.drafts.map((item) =>
        item.id === draftIdValue
          ? {
              ...item,
              draft: {
                ...item.draft,
                grading: item.draft.grading.filter((_, index) => index !== gradingIndex),
              },
            }
          : item,
      ),
    );
  }

  return (
    <form action={importCourseDraftsAction} className="grid gap-5">
      <div className="grid gap-4 rounded-md border border-dashed border-fos-primary/40 bg-fos-primary/5 p-4 md:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-fos-primary text-fos-primary-foreground">
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold">Drop in syllabus content</p>
              <p className="text-sm text-muted-foreground">
                Upload several syllabi, paste one, or try samples. Review the extracted semester before import.
              </p>
            </div>
          </div>
          <label className="grid gap-2 text-sm font-medium">
            Local syllabus files
            <Input
              type="file"
              accept=".pdf,.docx,.txt,.md,.csv,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown,text/csv"
              multiple
              onChange={handleFileChange}
            />
          </label>
          <p className="text-xs leading-5 text-muted-foreground">
            Active now: {courseFileImportPolicy.allowedExtensions.join(", ")} under{" "}
            {courseFileImportPolicy.maxBytes / 1024 / 1024} MB each, up to 10 files. PDF and DOCX files are converted
            to text before draft fields are created.
          </p>
        </div>
        <div className="grid gap-3">
          <label className="grid gap-2 text-sm font-medium">
            Or paste syllabus text
            <Textarea
              value={pastedText}
              onChange={(event) => setPastedText(event.target.value)}
              placeholder="Paste schedule, grading, assignments, exams, policies..."
              rows={8}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={handlePastePreview} variant="secondary">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Extract pasted text
            </Button>
            <Button type="button" onClick={handleSample} variant="outline">
              Try sample syllabi
            </Button>
          </div>
        </div>
      </div>

      <input type="hidden" name="drafts" value={draftsJson} />
      <div className="grid gap-2 rounded-md border bg-background p-3 text-sm text-muted-foreground">
        <p>
          Extraction creates structured draft fields first. Raw file content is not stored in the preview workspace, and
          nothing becomes final until Review Board accepts it.
        </p>
      </div>
      {state.status === "error" ? (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {state.message}
        </div>
      ) : null}
      {state.status === "extracting" ? (
        <div role="status" className="rounded-md border border-fos-primary/20 bg-fos-primary/5 p-3 text-sm text-fos-primary">
          Extracting syllabus files and building draft review items...
        </div>
      ) : null}

      {state.drafts.length > 0 ? (
        <div className="rounded-md border bg-background p-4 text-sm shadow-sm">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex items-center gap-2 font-semibold">
                <FileText className="h-4 w-4 text-fos-primary" aria-hidden="true" />
                Draft preview
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Extraction preview:
                {summary.courses} course draft(s), {summary.dates} dated item(s), {summary.grading} grading weight(s),{" "}
                {summary.warnings} warning(s)
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setDrafts([])}>
              Clear
            </Button>
          </div>
          <div className="grid gap-3">
            {state.drafts.map((item) => (
              <div key={item.id} className="rounded-md border bg-fos-page p-3">
                <div className="mb-3 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="font-semibold">{item.draft.code || "Course code needs review"}</p>
                    <p className="text-muted-foreground">{item.draft.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.sourceName} / {item.sourceType}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-md border bg-background px-2 py-1 font-medium">
                      {confidenceLabel(item.draft.confidence)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeDraft(item.id)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border bg-background text-muted-foreground hover:text-foreground"
                      aria-label={`Remove ${item.sourceName}`}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  <div className="rounded-md border bg-background p-3">
                    <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">Course</p>
                    <p className="mt-2">
                      {item.draft.instructor || "Instructor needs review"} / {item.draft.credits} credits
                    </p>
                  </div>
                  <div className="rounded-md border bg-background p-3">
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      Calendar
                    </p>
                    <p className="mt-2">
                      {item.draft.meeting
                        ? `${item.draft.meeting.days.join("/")} ${item.draft.meeting.startTime}-${item.draft.meeting.endTime}`
                        : "Meeting pattern needs review"}
                    </p>
                    <p className="mt-1 text-muted-foreground">{item.draft.events.length} dated item(s)</p>
                  </div>
                  <div className="rounded-md border bg-background p-3">
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                      <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                      Packet
                    </p>
                    <p className="mt-2">{item.draft.grading.length} grading weight(s)</p>
                    <p className="mt-1 text-muted-foreground">
                      {item.draft.materials.length} material(s), {item.draft.policies.length} note(s)
                    </p>
                  </div>
                </div>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div className="rounded-md border bg-background p-3">
                    <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                      Extracted dates to review
                    </p>
                    <div className="mt-2 grid gap-2">
                      {item.draft.events.length > 0 ? (
                        item.draft.events.slice(0, 6).map((event, eventIndex) => (
                          <div key={`${event.title}-${event.startsAt}`} className="rounded-md border bg-fos-page p-2 text-xs">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-medium">
                                  {event.kind}: {event.title}
                                </p>
                                <p className="mt-1 text-muted-foreground">{formatDraftDate(event.startsAt)}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeDraftEvent(item.id, eventIndex)}
                                className="shrink-0 rounded-md border bg-background px-2 py-1 text-muted-foreground hover:text-foreground"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="rounded-md border bg-muted/30 p-2 text-xs text-muted-foreground">
                          No dated items were detected. Paste the schedule table text if the source file used images.
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="rounded-md border bg-background p-3">
                    <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                      Grade weights to review
                    </p>
                    <div className="mt-2 grid gap-2">
                      {item.draft.grading.length > 0 ? (
                        item.draft.grading.map((grade, gradingIndex) => (
                          <div key={`${grade.label}-${grade.weight}`} className="flex items-center justify-between gap-2 rounded-md border bg-fos-page p-2 text-xs">
                            <span>
                              {grade.label}: {grade.weight}%
                            </span>
                            <button
                              type="button"
                              onClick={() => removeDraftGrading(item.id, gradingIndex)}
                              className="shrink-0 rounded-md border bg-background px-2 py-1 text-muted-foreground hover:text-foreground"
                            >
                              Remove
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="rounded-md border bg-muted/30 p-2 text-xs text-muted-foreground">
                          No grading weights were detected.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <Button type="submit" className="w-fit" disabled={state.drafts.length === 0} size="lg">
        {state.drafts.length <= 1 ? "Import draft" : `Import ${state.drafts.length} drafts`} to Review Board
      </Button>
    </form>
  );
}
