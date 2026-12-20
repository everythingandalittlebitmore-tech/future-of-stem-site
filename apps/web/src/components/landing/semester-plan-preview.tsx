import { CheckCircle2, Clock3, FileDown, ShieldCheck } from "lucide-react";
import type { SemesterModel } from "@/lib/semester/types";
import { cn } from "@/lib/utils";

type PreviewSummary = {
  open: number;
  blocking: number;
  warnings: number;
  confirmedCourses: number;
  totalCourses: number;
  exportReady: boolean;
};

const reviewStateLabel: Record<string, string> = {
  confirmed: "Reviewed",
  draft: "Draft",
  needs_review: "Needs review",
  ignored: "Skipped",
};

const reviewStateClass: Record<string, string> = {
  confirmed: "border-status-reviewed/30 bg-status-reviewed/10 text-status-reviewed",
  draft: "border-status-draft/30 bg-status-draft/10 text-status-draft",
  needs_review: "border-status-review/30 bg-status-review/10 text-status-review",
  ignored: "border-muted bg-muted text-muted-foreground",
};

export function SemesterPlanPreview({
  model,
  summary,
}: {
  model: SemesterModel;
  summary: PreviewSummary;
}) {
  const visibleCourses = model.courses.slice(0, 3);
  const visibleEvents = model.events.slice(0, 3);

  return (
    <div
      aria-label="Semester planning preview"
      className="mx-auto w-full max-w-6xl overflow-hidden rounded-[10px] border border-[#cfc4b2] bg-[#fffcf6]/95 p-3 shadow-[0_28px_80px_rgba(35,32,24,0.13)] md:p-4"
    >
      <div className="mb-3 h-1.5 rounded-full bg-[linear-gradient(90deg,#006b63_0%,#00a0b2_42%,#f4eee3_64%,#d9001b_100%)]" />
      <div className="flex flex-col gap-3 border-b border-[#ded4c3] pb-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#171611]">Semester plan</p>
          <p className="text-xs text-[#645e52]">
            {model.workspace.schoolName} / {model.workspace.termLabel}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-md border border-[#ded4c3] bg-[#f8f0e4] px-3 py-2">
            <p className="font-semibold text-[#171611]">{summary.totalCourses}</p>
            <p className="text-[#645e52]">Courses</p>
          </div>
          <div className="rounded-md border border-[#ded4c3] bg-[#f8f0e4] px-3 py-2">
            <p className="font-semibold text-[#171611]">{summary.open}</p>
            <p className="text-[#645e52]">Review</p>
          </div>
          <div className="rounded-md border border-[#ded4c3] bg-[#f8f0e4] px-3 py-2">
            <p className="font-semibold text-[#171611]">{summary.exportReady ? "Ready" : "Gated"}</p>
            <p className="text-[#645e52]">Export</p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 pt-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(260px,0.75fr)]">
        <div className="space-y-2">
          {visibleCourses.map((course) => (
            <div key={course.id} className="rounded-md border border-[#ded4c3] bg-white/90 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#171611]">{course.code}</p>
                  <p className="mt-1 text-xs leading-5 text-[#645e52]">{course.title}</p>
                </div>
                <span
                  className={cn(
                    "rounded-md border px-2 py-1 text-xs font-medium",
                    reviewStateClass[course.reviewState] ?? reviewStateClass.draft,
                  )}
                >
                  {reviewStateLabel[course.reviewState] ?? "Draft"}
                </span>
              </div>
              <div className="mt-3 grid gap-2 text-xs text-[#645e52] sm:grid-cols-2">
                <span>{course.instructor || "Instructor TBD"}</span>
                <span>{course.meetings[0]?.location || "Meeting location TBD"}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <div className="rounded-md border border-[#ded4c3] bg-white/90 p-3">
            <div className="mb-3 flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-[#006b63]" aria-hidden="true" />
              <p className="text-sm font-semibold">Upcoming dates</p>
            </div>
            <div className="space-y-2">
              {visibleEvents.map((event) => (
                <div key={event.id} className="flex items-start justify-between gap-3 text-xs">
                  <span className="leading-5 text-[#645e52]">{event.title}</span>
                  <span className="shrink-0 rounded-full bg-[#d9001b]/10 px-2 py-1 font-medium text-[#171611]">
                    {event.kind}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-[#ded4c3] bg-white/90 p-3">
            <div className="mb-3 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-status-reviewed" aria-hidden="true" />
              <p className="text-sm font-semibold">Review gate</p>
            </div>
            <div className="space-y-2 text-xs text-[#645e52]">
              <div className="flex justify-between gap-3">
                <span>Blocking items</span>
                <span className="font-semibold text-[#171611]">{summary.blocking}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span>Warnings</span>
                <span className="font-semibold text-[#171611]">{summary.warnings}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span>Reviewed courses</span>
                <span className="font-semibold text-[#171611]">
                  {summary.confirmedCourses}/{summary.totalCourses}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-md border border-[#006b63]/20 bg-[#006b63]/10 p-3 text-xs text-[#006b63]">
              <FileDown className="mb-2 h-4 w-4" aria-hidden="true" />
              Markdown / CSV / ICS
            </div>
            <div className="rounded-md border border-[#d9001b]/15 bg-[#d9001b]/10 p-3 text-xs text-[#171611]">
              <ShieldCheck className="mb-2 h-4 w-4 text-[#006b63]" aria-hidden="true" />
              Review before export
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
