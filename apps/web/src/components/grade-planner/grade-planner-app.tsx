"use client";

import {
  AlertCircle,
  Check,
  ClipboardPaste,
  Download,
  FileSpreadsheet,
  Flag,
  ListChecks,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  calculateGradeCourseV2,
  clearLegacyGradePlannerStorage,
  courseFromParsedRows,
  createGradeCourseV2,
  exportGradeCourseBackup,
  importGradeCourseBackup,
  parseGradeRows,
  type GradeCourseV2,
} from "@/lib/grade-planner";

type Assignment = GradeCourseV2["assignments"][number];
type AssignmentStatus = Assignment["status"];
type ReviewGroup = "graded" | "remaining" | "attention";
type StepKey = "course" | "grades" | "review" | "plan" | "export";

const STEPS: Array<{ key: StepKey; label: string }> = [
  { key: "course", label: "Add course" },
  { key: "grades", label: "Add grades" },
  { key: "review", label: "Review" },
  { key: "plan", label: "Plan" },
  { key: "export", label: "Export" },
];

const EXAMPLE_TABLE = `Assignment\tStatus\tEarned\tPossible\tScenario
Quiz 1\tGraded\t18\t20\t
Midterm\tGraded\t82\t100\t
Final exam\tRemaining\t\t150\t120`;

export function GradePlannerApp() {
  const [ready, setReady] = useState(false);
  const [course, setCourse] = useState<GradeCourseV2>(() => createGradeCourseV2());
  const [pasteText, setPasteText] = useState("");
  const [parsed, setParsed] = useState<ReturnType<typeof parseGradeRows> | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [pendingBackup, setPendingBackup] = useState<GradeCourseV2 | null>(null);
  const [finishOpen, setFinishOpen] = useState(false);
  const [exportBusy, setExportBusy] = useState<"workbook" | "backup" | null>(null);
  const [exported, setExported] = useState(false);
  const restoreRef = useRef<HTMLInputElement>(null);
  const result = useMemo(() => calculateGradeCourseV2(course), [course]);

  useEffect(() => {
    queueMicrotask(() => setReady(true));
  }, []);

  const groups = useMemo(() => {
    const output: Record<ReviewGroup, Assignment[]> = { graded: [], remaining: [], attention: [] };
    for (const assignment of course.assignments) {
      if (assignment.reviewState === "check" || !["graded", "remaining"].includes(assignment.status)) {
        output.attention.push(assignment);
      } else if (assignment.status === "graded") {
        output.graded.push(assignment);
      } else {
        output.remaining.push(assignment);
      }
    }
    return output;
  }, [course.assignments]);

  const progress: Record<StepKey, boolean> = {
    course: Boolean(course.name.trim() && course.targetPercent !== null && course.pointsModelConfirmed),
    grades: course.assignments.length > 0,
    review: course.assignments.length > 0 && course.assignments.every((item) => item.reviewState !== "check" && item.status !== "unresolved"),
    plan: result.status === "ready",
    export: exported,
  };

  if (!ready) {
    return (
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8" aria-labelledby="grade-planner-loading-heading">
        <div className="border-2 border-fos-ink bg-fos-cream p-6 shadow-[5px_5px_0_rgba(22,33,31,0.1)]" role="status" aria-live="polite">
          <p className="fos-eyebrow text-fos-primary">Session-only Grade Planner</p>
          <h1 id="grade-planner-loading-heading" className="mt-2 text-2xl font-extrabold">Preparing the interactive planner…</h1>
          <p className="mt-2 text-sm leading-6 text-fos-ink/70">The course form will appear when this browser is ready.</p>
        </div>
      </section>
    );
  }

  function patchCourse(patch: Partial<GradeCourseV2>) {
    setExported(false);
    setCourse((current) => ({ ...current, ...patch, updatedAt: new Date().toISOString() }));
  }

  function patchAssignment(id: string, patch: Partial<Assignment>) {
    setExported(false);
    setCourse((current) => ({
      ...current,
      updatedAt: new Date().toISOString(),
      assignments: current.assignments.map((item) => item.id === id ? { ...item, ...patch } : item),
    }));
  }

  function removeAssignment(id: string) {
    setExported(false);
    setCourse((current) => ({
      ...current,
      updatedAt: new Date().toISOString(),
      assignments: current.assignments.filter((item) => item.id !== id),
    }));
  }

  function addManualRow() {
    const now = Date.now();
    const assignment: Assignment = {
      id: globalThis.crypto?.randomUUID?.() ?? `manual-${now}`,
      name: "",
      status: "remaining",
      reviewState: "entered",
      pointsEarned: null,
      pointsPossible: null,
      scenarioPoints: null,
      sourceRow: null,
      originalRow: null,
      note: null,
      courseHint: null,
    };
    patchCourse({ assignments: [...course.assignments, assignment] });
    setNotice("Blank row added to Review.");
    requestAnimationFrame(() => document.querySelector("#review-heading")?.scrollIntoView({ behavior: "smooth" }));
  }

  function inspectPaste() {
    setError("");
    setNotice("");
    try {
      const next = parseGradeRows(pasteText, { expectedCourseName: course.name.trim() || undefined });
      setParsed(next);
      if (next.status === "blocked") setError(next.issues.map((issue) => issue.message).join(" "));
    } catch (caught) {
      setParsed(null);
      setError(messageFor(caught, "The pasted table could not be read."));
    }
  }

  function addParsedRows() {
    if (!parsed?.canImport) return;
    try {
      const imported = courseFromParsedRows(parsed);
      patchCourse({ assignments: [...course.assignments, ...imported.assignments] });
      setPasteText("");
      setParsed(null);
      setNotice("Imported rows were added to Review. Confirm every imported critical value before planning.");
      requestAnimationFrame(() => document.querySelector("#review-heading")?.scrollIntoView({ behavior: "smooth" }));
    } catch (caught) {
      setError(messageFor(caught, "The parsed rows could not be added."));
    }
  }

  async function downloadWorkbook() {
    if (result.status !== "ready") {
      setError("Resolve the Review and Plan issues before exporting a workbook.");
      return;
    }
    setExportBusy("workbook");
    setError("");
    try {
      const { generateGradePlannerWorkbook } = await import("@/lib/grade-planner/workbook");
      const workbookCourse = {
        schemaVersion: 2 as const,
        courseName: course.name,
        targetPercent: course.targetPercent,
        simplePointsConfirmed: course.pointsModelConfirmed,
        assignments: course.assignments.map((item) => ({
          id: item.id,
          title: item.name,
          status: item.status,
          earnedPoints: item.pointsEarned,
          possiblePoints: item.pointsPossible,
          hypotheticalPoints: item.scenarioPoints,
          reviewState: item.reviewState,
          originalRow: item.originalRow,
          source: item.sourceRow,
        })),
        unresolved: course.assignments.filter((item) => item.status === "unresolved" || item.reviewState === "check").map((item) => ({ id: item.id, note: item.note, originalRow: item.originalRow })),
        updatedAt: course.updatedAt,
      };
      const bytes = await generateGradePlannerWorkbook(workbookCourse);
      downloadBytes(bytes, `${slug(course.name || "grade-planner")}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      setExported(true);
      setNotice("Workbook downloaded.");
    } catch (caught) {
      setError(messageFor(caught, "The workbook could not be generated."));
    } finally {
      setExportBusy(null);
    }
  }

  async function downloadBackup() {
    setExportBusy("backup");
    setError("");
    try {
      const backup = await exportGradeCourseBackup(course);
      downloadBytes(backup, `${slug(course.name || "grade-planner")}-backup.json`, "application/json");
      setExported(true);
      setNotice("Grade Planner backup downloaded.");
    } catch (caught) {
      setError(messageFor(caught, "The backup could not be generated."));
    } finally {
      setExportBusy(null);
    }
  }

  async function readBackup(file: File) {
    setError("");
    try {
      const restored = await importGradeCourseBackup(await file.text());
      setPendingBackup(restored);
      setNotice("Backup checked. Confirm before replacing this session.");
    } catch (caught) {
      setPendingBackup(null);
      setError(messageFor(caught, "This is not a valid Grade Planner backup."));
    } finally {
      if (restoreRef.current) restoreRef.current.value = "";
    }
  }

  function finishAndClear() {
    clearLegacyGradePlannerStorage();
    setCourse(createGradeCourseV2());
    setPasteText("");
    setParsed(null);
    setPendingBackup(null);
    setExported(false);
    setError("");
    setNotice("Grade Planner data cleared from this tab.");
    setFinishOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <section className="border-b-2 border-fos-ink bg-fos-cream">
        <div className="fos-graph-paper fos-graph-paper-fade">
          <div className="mx-auto max-w-7xl px-5 py-5 md:px-8 md:py-11">
            <div className="mt-2 grid gap-3 md:gap-7 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-end">
              <div>
                <p className="fos-eyebrow text-fos-red">Session-only · points-based course</p>
                <h1 className="fos-display-lg fos-grade-planner-title mt-2 md:mt-3">Grade Planner</h1>
                <p className="mt-4 max-w-3xl text-lg leading-8 text-fos-ink/75">Paste one course’s grade table, review every value, then plan what you need. Your work stays in this tab unless you download it.</p>
              </div>
              <div className="border-2 border-fos-ink bg-white p-3 shadow-[5px_5px_0_rgba(0,107,99,0.18)] md:p-4">
                <p className="flex items-center gap-2 text-sm font-extrabold"><ShieldCheck className="size-4 text-fos-primary" aria-hidden="true" />Nothing is uploaded or synced</p>
                <p className="mt-2 text-sm leading-6 text-fos-ink/70">This session is held in memory only. On a shared device, download a backup if needed, choose “Finish and clear,” and close the tab.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-3 md:px-8 md:py-6">
        <nav aria-label="Grade Planner progress" className="border-2 border-fos-ink bg-white p-2">
          <ol className="flex gap-1 overflow-x-auto sm:grid sm:grid-cols-5">
            {STEPS.map((step, index) => (
              <li key={step.key} className="shrink-0 sm:shrink">
                <a href={`#${step.key}`} className="flex min-h-11 items-center gap-2 px-3 py-2 text-sm font-bold text-fos-ink no-underline hover:bg-fos-mint/30 focus-visible:outline-2 focus-visible:outline-fos-primary">
                  <span className={`grid size-6 shrink-0 place-items-center border font-mono text-xs ${progress[step.key] ? "border-fos-primary bg-fos-primary text-white" : "border-fos-ink/25"}`}>{progress[step.key] ? <Check className="size-3.5" aria-hidden="true" /> : index + 1}</span>
                  {step.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div aria-live="polite" className="mt-4 min-h-6">
          {error ? <p role="alert" className="flex gap-2 font-bold text-fos-red"><AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />{error}</p> : notice ? <p role="status" className="flex gap-2 font-bold text-fos-primary"><Check className="mt-0.5 size-5 shrink-0" aria-hidden="true" />{notice}</p> : null}
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-6 px-5 pb-14 md:space-y-8 md:px-8">
        <StepSection id="course" number="1" eyebrow="Add course" title="Name the course and set your target">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Course name" value={course.name} onChange={(name) => patchCourse({ name })} placeholder="e.g. CHEM 101" />
            <NumberField label="Target grade" suffix="%" value={course.targetPercent} onChange={(targetPercent) => patchCourse({ targetPercent })} max={100} />
          </div>
          <label className="mt-5 flex min-h-12 cursor-pointer items-start gap-3 border-2 border-fos-ink/20 p-3 focus-within:border-fos-primary">
            <input name="points-model-confirmed" type="checkbox" className="mt-0.5 size-5 accent-fos-primary" checked={course.pointsModelConfirmed} onChange={(event) => patchCourse({ pointsModelConfirmed: event.target.checked })} />
            <span><span className="block font-extrabold">This course uses a points-based grading system.</span><span className="mt-1 block text-sm leading-5 text-fos-ink/70">Do not use this planner for weighted categories, curves, drops, replacements, or unknown future work.</span></span>
          </label>
        </StepSection>

        <StepSection id="grades" number="2" eyebrow="Add grades" title="Paste one grade table">
          <p className="max-w-3xl text-sm leading-6 text-fos-ink/70">Copy rows from one course only. Include a title, status, earned points, possible points, and an optional scenario. Tabs, commas, and aligned text are accepted. Remove names, student IDs, messages, and unrelated courses first.</p>
          <label className="mt-5 block" htmlFor="grade-table"><span className="block text-base font-extrabold">Grade table</span><textarea id="grade-table" name="grade-table" value={pasteText} onChange={(event) => { setPasteText(event.target.value); setParsed(null); }} className={`${inputClass} mt-2 min-h-60 resize-y py-3 font-mono text-base`} placeholder={EXAMPLE_TABLE} spellCheck={false} /></label>
          <details className="mt-3 border border-fos-ink/15 bg-fos-cream p-3"><summary className="min-h-11 cursor-pointer py-2 font-bold">Show a paste example</summary><pre className="whitespace-pre-wrap break-words border-t border-fos-ink/15 pt-3 text-xs leading-6">{EXAMPLE_TABLE}</pre></details>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={inspectPaste} disabled={!pasteText.trim()} className={primaryButton}><ClipboardPaste className="size-4" aria-hidden="true" />Review pasted table</button>
            <button type="button" onClick={addManualRow} className={quietButton}><Plus className="size-4" aria-hidden="true" />Add one row manually</button>
          </div>
          {parsed ? <ParsePreview parsed={parsed} onAdd={addParsedRows} /> : null}
          <p className="mt-5 border-t border-fos-ink/15 pt-4 text-sm leading-6 text-fos-ink/65"><strong>Screenshot and PDF assistance is not yet available.</strong> Enter or paste visible values yourself; this tool does not send files to an AI provider.</p>
        </StepSection>

        <StepSection id="review" number="3" eyebrow="Review" title="Confirm what the calculator may use" headingId="review-heading">
          <p className="text-sm leading-6 text-fos-ink/70">Imported titles, statuses, earned points, possible points, and scenarios remain unconfirmed until you check them here. Ambiguous rows stay in Needs Attention and block planning.</p>
          {course.assignments.length === 0 ? <EmptyState text="No grades yet. Paste a table above or add one manual row." /> : (
            <div className="mt-6 space-y-6">
              <ReviewSection title="Graded" description="Completed work included in your actual grade." assignments={groups.graded} onPatch={patchAssignment} onRemove={removeAssignment} />
              <ReviewSection title="Remaining" description="Known future work used for minimum, maximum, needed, and what-if results." assignments={groups.remaining} onPatch={patchAssignment} onRemove={removeAssignment} />
              <ReviewSection title="Needs Attention" description="Imported or ambiguous rows that must be resolved before planning." assignments={groups.attention} onPatch={patchAssignment} onRemove={removeAssignment} attention />
            </div>
          )}
        </StepSection>

        <StepSection id="plan" number="4" eyebrow="Plan" title="See where you stand">
          <Results result={result} target={course.targetPercent} />
        </StepSection>

        <StepSection id="export" number="5" eyebrow="Export" title="Download your workbook or backup">
          <p className="text-sm leading-6 text-fos-ink/70">The workbook and backup are created locally. Download a backup before finishing if you want to reopen this work later.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={downloadWorkbook} disabled={exportBusy !== null || result.status !== "ready"} className={primaryButton}><FileSpreadsheet className="size-4" aria-hidden="true" />{exportBusy === "workbook" ? "Creating workbook…" : "Download workbook"}</button>
            <button type="button" onClick={downloadBackup} disabled={exportBusy !== null} className={secondaryButton}><Download className="size-4" aria-hidden="true" />{exportBusy === "backup" ? "Creating backup…" : "Download Grade Planner backup"}</button>
          </div>
          <details className="mt-6 border-t border-fos-ink/15 pt-3">
            <summary className="min-h-11 cursor-pointer py-2 font-bold">Advanced: restore a backup</summary>
            <p className="text-sm leading-6 text-fos-ink/70">Choose a Grade Planner JSON backup. It is checked locally and will not replace this session until you confirm.</p>
            <input ref={restoreRef} name="grade-planner-backup" type="file" accept="application/json,.json" onChange={(event) => { const file = event.target.files?.[0]; if (file) void readBackup(file); }} className="mt-3 block min-h-11 w-full border-2 border-fos-ink/25 bg-white p-2 text-base file:mr-3 file:border-0 file:bg-fos-primary file:px-3 file:py-2 file:font-bold file:text-white" />
            {pendingBackup ? <div className="mt-4 border-2 border-fos-gold bg-fos-gold/10 p-4"><p className="font-extrabold">Replace this session with “{pendingBackup.name || "Unnamed course"}”?</p><p className="mt-1 text-sm">{pendingBackup.assignments.length} grade rows · target {pendingBackup.targetPercent ?? "not set"}%</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" className={primaryButton} onClick={() => { setCourse(pendingBackup); setExported(false); setPendingBackup(null); setNotice("Backup restored into this session."); }}>Confirm restore</button><button type="button" className={quietButton} onClick={() => setPendingBackup(null)}>Cancel</button></div></div> : null}
          </details>
          <div className="mt-7 border-2 border-fos-red/50 bg-fos-red/5 p-4">
            <h3 className="font-extrabold">Finish on this device</h3>
            <p className="mt-1 text-sm leading-6">Download a backup first if you need this work again. Finishing resets this tab and clears older Grade Planner browser drafts.</p>
            {!finishOpen ? <button type="button" onClick={() => setFinishOpen(true)} className={`${dangerButton} mt-4`}><RotateCcw className="size-4" aria-hidden="true" />Finish and clear</button> : <div className="mt-4"><p className="font-bold">Have you downloaded anything you need?</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={finishAndClear} className={dangerButton}>Yes, finish and clear</button><button type="button" onClick={() => setFinishOpen(false)} className={secondaryButton}>Go back</button></div></div>}
          </div>
        </StepSection>
      </div>
    </>
  );
}

function StepSection({ id, number, eyebrow, title, headingId, children }: { id: StepKey; number: string; eyebrow: string; title: string; headingId?: string; children: React.ReactNode }) {
  const resolvedHeadingId = headingId ?? `${id}-heading`;
  return <section id={id} aria-labelledby={resolvedHeadingId} className="scroll-mt-24 border-2 border-fos-ink bg-white p-4 shadow-[5px_5px_0_rgba(22,33,31,0.1)] md:p-7"><header className="mb-4 flex items-start gap-3 md:mb-6 md:gap-4"><span className="grid size-9 shrink-0 place-items-center border-2 border-fos-ink bg-fos-cream font-mono text-sm font-bold md:size-10">{number}</span><div><p className="fos-eyebrow text-fos-primary">{eyebrow}</p><h2 id={resolvedHeadingId} className="mt-1 text-xl font-extrabold md:text-2xl">{title}</h2></div></header>{children}</section>;
}

function ParsePreview({ parsed, onAdd }: { parsed: ReturnType<typeof parseGradeRows>; onAdd: () => void }) {
  return <div className={`mt-5 border-2 p-4 ${parsed.status === "blocked" ? "border-fos-red bg-fos-red/5" : "border-fos-primary bg-fos-mint/25"}`}><p className="font-extrabold">{parsed.status === "blocked" ? "Paste blocked" : `${parsed.rows.length} row${parsed.rows.length === 1 ? "" : "s"} ready for Review`}</p><p className="mt-1 text-sm leading-6">Delimiter: {parsed.delimiter ?? "not detected"} · Header {parsed.headerDetected ? "detected" : "not detected"}</p>{parsed.issues.length > 0 ? <ul className="mt-3 space-y-1 text-sm">{parsed.issues.map((issue) => <li key={`${issue.code}-${issue.sourceRow ?? "all"}-${issue.message}`}>• {issue.message}</li>)}</ul> : null}{parsed.canImport ? <button type="button" onClick={onAdd} className={`${primaryButton} mt-4`}><ListChecks className="size-4" aria-hidden="true" />Add rows to Review</button> : <p className="mt-3 text-sm font-bold">Fix every ambiguity in the pasted text before importing.</p>}</div>;
}

function ReviewSection({ title, description, assignments, onPatch, onRemove, attention = false }: { title: string; description: string; assignments: Assignment[]; onPatch: (id: string, patch: Partial<Assignment>) => void; onRemove: (id: string) => void; attention?: boolean }) {
  return <section aria-label={title}><div className="flex items-baseline justify-between gap-3 border-b-2 border-fos-ink/20 pb-2"><div><h3 className="text-xl font-extrabold">{title}</h3><p className="mt-1 text-sm text-fos-ink/65">{description}</p></div><span className="font-mono text-sm font-bold">{assignments.length}</span></div>{assignments.length === 0 ? <p className="py-4 text-sm text-fos-ink/55">No rows in this group.</p> : <div className="mt-3 grid gap-3">{assignments.map((assignment) => <AssignmentCard key={assignment.id} assignment={assignment} onPatch={(patch) => onPatch(assignment.id, patch)} onRemove={() => onRemove(assignment.id)} attention={attention} />)}</div>}</section>;
}

function AssignmentCard({ assignment, onPatch, onRemove, attention }: { assignment: Assignment; onPatch: (patch: Partial<Assignment>) => void; onRemove: () => void; attention: boolean }) {
  const imported = assignment.sourceRow !== null;
  const statusText = assignment.reviewState === "check" ? "Check imported values" : assignment.reviewState === "confirmed" ? "Imported values confirmed" : assignment.reviewState === "excluded" ? "Excluded" : "Manual entry";
  return <fieldset className={`border-2 p-4 ${attention ? "border-fos-gold bg-fos-gold/5" : "border-fos-ink/20 bg-fos-cream/40"}`}><legend className="px-1 font-mono text-xs font-bold uppercase tracking-[0.08em]">{statusText}</legend><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(10rem,1fr)_10rem_8rem_8rem_8rem_auto] lg:items-end"><TextField label="Title" value={assignment.name} onChange={(name) => onPatch({ name })} placeholder="Assignment" /><SelectField label="Status" value={assignment.status} onChange={(status) => onPatch(status === "remaining" ? { status, pointsEarned: null } : status === "graded" ? { status, scenarioPoints: null } : status === "missing" ? { status, pointsEarned: 0, scenarioPoints: null } : status === "unresolved" ? { status, reviewState: "check", scenarioPoints: null } : { status, reviewState: "excluded", scenarioPoints: null })} /><NumberField label="Earned" value={assignment.pointsEarned} onChange={(pointsEarned) => onPatch({ pointsEarned })} disabled={assignment.status !== "graded"} /><NumberField label="Possible" value={assignment.pointsPossible} onChange={(pointsPossible) => onPatch({ pointsPossible })} /><NumberField label="What-if" value={assignment.scenarioPoints} onChange={(scenarioPoints) => onPatch({ scenarioPoints })} disabled={assignment.status !== "remaining"} optional /><button type="button" onClick={onRemove} aria-label={`Remove ${assignment.name || "grade row"}`} className="grid size-11 place-items-center border-2 border-transparent text-fos-red hover:border-fos-red focus-visible:outline-2 focus-visible:outline-fos-red"><Trash2 className="size-5" aria-hidden="true" /></button></div>{assignment.originalRow ? <details className="mt-3"><summary className="min-h-11 cursor-pointer py-2 text-sm font-bold">Show original pasted row</summary><pre className="whitespace-pre-wrap break-words border-l-2 border-fos-ink/20 pl-3 text-xs">{assignment.originalRow}</pre></details> : null}{assignment.note ? <p className="mt-2 text-sm text-fos-red">{assignment.note}</p> : null}{imported && assignment.reviewState === "check" ? <button type="button" disabled={assignment.status === "unresolved"} className={`${primaryButton} mt-3`} onClick={() => onPatch({ reviewState: "confirmed" })}><Check className="size-4" aria-hidden="true" />Confirm imported critical values</button> : null}</fieldset>;
}

function Results({ result, target }: { result: ReturnType<typeof calculateGradeCourseV2>; target: number | null }) {
  if (result.status === "blocked") {
    return <div role="status" className="border-2 border-fos-gold bg-fos-gold/10 p-5"><p className="flex gap-2 font-extrabold"><AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />Planning is blocked</p><ul className="mt-3 space-y-2 text-sm leading-6">{result.issues.map((issue) => <li key={issue}>• {issue}</li>)}</ul></div>;
  }

  const targetStatus = result.outcome === "secured"
    ? {
        label: "Secured",
        title: "The target is mathematically secured",
        detail: `Your minimum final grade is ${percent(result.minimumFinalPercent)}, which meets the ${percent(target)} target.`,
        className: "border-fos-primary bg-fos-mint/35",
      }
    : result.outcome === "impossible"
      ? {
          label: "Impossible with known points",
          title: "The target is not reachable with the known remaining points",
          detail: `Your maximum final grade is ${percent(result.maximumFinalPercent)}, below the ${percent(target)} target.`,
          className: "border-fos-red bg-fos-red/5",
        }
      : {
          label: "Needed",
          title: "The target remains possible",
          detail: `You need ${points(result.requiredRemainingPoints)} points, an average of ${percent(result.requiredRemainingAveragePercent)} across the remaining work.`,
          className: "border-fos-gold bg-fos-gold/10",
        };

  return (
    <div aria-live="polite">
      <div className={`mb-5 border-2 p-4 ${targetStatus.className}`}>
        <p className="font-mono text-xs font-bold uppercase tracking-[0.08em]">Target status: {targetStatus.label}</p>
        <p className="mt-2 font-extrabold">{targetStatus.title}</p>
        <p className="mt-1 text-sm leading-6">{targetStatus.detail}</p>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Metric label="Actual" value={percent(result.actualPercent)} detail="Graded work" />
        <Metric label="Minimum" value={percent(result.minimumFinalPercent)} detail="Zero remaining" />
        <Metric label="Maximum" value={percent(result.maximumFinalPercent)} detail="All remaining" />
        <Metric label="Target" value={percent(target)} detail="Your goal" />
        <Metric label="Average needed" value={percent(result.requiredRemainingAveragePercent)} detail={`${points(result.requiredRemainingPoints)} points`} />
      </dl>
      <div className="mt-5 border-2 border-fos-primary bg-fos-mint/25 p-5">
        <p className="flex items-center gap-2 font-extrabold"><Flag className="size-5 text-fos-primary" aria-hidden="true" />Separate what-if scenario</p>
        <p className="mt-2 font-mono text-3xl font-bold">{percent(result.scenarioFinalPercent)}</p>
        <p className="mt-2 text-sm leading-6 text-fos-ink/70">Uses only scenario points entered for Remaining rows. It never changes Actual.</p>
      </div>
      <details className="mt-5 border-t border-fos-ink/15 pt-3">
        <summary className="min-h-11 cursor-pointer py-2 font-bold">Formula and assumptions</summary>
        <ul className="space-y-2 text-sm leading-6">{result.formulas.map((formula) => <li key={formula} className="font-mono text-xs">{formula}</li>)}{result.assumptions.map((assumption) => <li key={assumption}>• {assumption}</li>)}</ul>
      </details>
    </div>
  );
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) { return <div className="min-h-28 border-2 border-fos-ink/20 bg-fos-cream p-4"><dt className="font-mono text-xs font-bold uppercase tracking-wide text-fos-ink/65">{label}</dt><dd className="mt-2 font-mono text-2xl font-bold tabular-nums">{value}</dd><p className="mt-2 text-xs text-fos-ink/65">{detail}</p></div>; }
function EmptyState({ text }: { text: string }) { return <div className="border-2 border-dashed border-fos-ink/25 bg-fos-cream p-5 text-sm text-fos-ink/65">{text}</div>; }

function TextField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) { return <label className="block"><span className="block text-sm font-extrabold">{label}</span><input name={label.toLowerCase().replaceAll(" ", "-")} value={value} maxLength={240} autoComplete="off" placeholder={placeholder} onChange={(event) => onChange(event.target.value)} className={`${inputClass} mt-2`} /></label>; }
function NumberField({ label, suffix, value, onChange, max = 1_000_000, optional = false, disabled = false }: { label: string; suffix?: string; value: number | null; onChange: (value: number | null) => void; max?: number; optional?: boolean; disabled?: boolean }) { return <label className="block"><span className="block text-sm font-extrabold">{label}{optional ? " (optional)" : ""}</span><span className="relative mt-2 block"><input name={label.toLowerCase().replaceAll(" ", "-")} type="number" inputMode="decimal" min="0" max={max} step="any" disabled={disabled} value={value ?? ""} onChange={(event) => { const next = event.target.value === "" ? null : Number(event.target.value); onChange(Number.isFinite(next) ? next : null); }} className={`${inputClass} ${suffix ? "pr-9" : ""}`} />{suffix ? <span className="pointer-events-none absolute right-3 top-3 font-mono text-sm">{suffix}</span> : null}</span></label>; }
function SelectField({ label, value, onChange }: { label: string; value: AssignmentStatus; onChange: (value: AssignmentStatus) => void }) { return <label className="block"><span className="block text-sm font-extrabold">{label}</span><select name={label.toLowerCase().replaceAll(" ", "-")} value={value} onChange={(event) => onChange(event.target.value as AssignmentStatus)} className={`${inputClass} mt-2`}><option value="graded">Graded</option><option value="remaining">Remaining</option><option value="missing">Missing</option><option value="excused">Excused</option><option value="excluded">Excluded</option><option value="unresolved">Needs review</option></select></label>; }

function downloadBytes(value: Blob | Uint8Array | string, filename: string, type: string) { const payload = value instanceof Uint8Array ? value.slice().buffer as ArrayBuffer : value; const blob = value instanceof Blob ? value : new Blob([payload], { type }); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url); }
function messageFor(value: unknown, fallback: string) { return value instanceof Error && value.message ? value.message : fallback; }
function slug(value: string) { return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "grade-planner"; }
function percent(value: number | null) { return value === null || !Number.isFinite(value) ? "—" : `${value.toFixed(2)}%`; }
function points(value: number | null) { return value === null || !Number.isFinite(value) ? "—" : value.toFixed(2); }

const inputClass = "min-h-11 w-full min-w-0 border-2 border-fos-ink/30 bg-white px-3 py-2 text-base text-fos-ink outline-none placeholder:text-fos-ink/40 focus:border-fos-primary focus:ring-2 focus:ring-fos-primary/20 disabled:cursor-not-allowed disabled:bg-fos-ink/5 disabled:text-fos-ink/50";
const primaryButton = "inline-flex min-h-11 items-center justify-center gap-2 border-2 border-fos-ink bg-fos-primary px-4 py-2 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:shadow-[3px_3px_0_rgba(22,33,31,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fos-primary disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 disabled:hover:shadow-none";
const secondaryButton = "inline-flex min-h-11 items-center justify-center gap-2 border-2 border-fos-ink bg-white px-4 py-2 text-sm font-extrabold text-fos-ink hover:bg-fos-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fos-primary disabled:cursor-not-allowed disabled:opacity-45";
const quietButton = "inline-flex min-h-11 items-center justify-center gap-2 px-3 py-2 text-sm font-bold text-fos-primary underline decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fos-primary";
const dangerButton = "inline-flex min-h-11 items-center justify-center gap-2 border-2 border-fos-red bg-white px-4 py-2 text-sm font-extrabold text-fos-red hover:bg-fos-red/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fos-red";
