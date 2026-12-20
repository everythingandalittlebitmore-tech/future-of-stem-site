import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileDown,
  LayoutDashboard,
  LockKeyhole,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { exportableCourseMeetings, exportableEvents } from "@/lib/semester/model";
import { reviewSummary } from "@/lib/semester/review";
import type { SemesterModel } from "@/lib/semester/types";
import { cn } from "@/lib/utils";

export type WorkflowStepKey = "dashboard" | "courses" | "review" | "schedule" | "exports";

const workflowSteps = [
  {
    key: "courses",
    href: "/courses/intake",
    label: "Add Courses",
    detail: "Enter, paste, or import course details.",
    icon: BookOpenCheck,
  },
  {
    key: "review",
    href: "/review-board",
    label: "Review Missing Info",
    detail: "Fix blockers and confirm uncertain details.",
    icon: ClipboardCheck,
  },
  {
    key: "schedule",
    href: "/schedule",
    label: "Check Schedule",
    detail: "See weekly meetings and important dates.",
    icon: CalendarDays,
  },
  {
    key: "exports",
    href: "/exports",
    label: "Export Packet",
    detail: "Download Markdown, CSV, ICS, or print/PDF.",
    icon: FileDown,
  },
] as const;

export function nextWorkflowAction(model: SemesterModel) {
  const summary = reviewSummary(model);

  if (model.courses.length === 0) {
    return { href: "/courses/intake", label: "Add your first course" };
  }

  if (summary.open > 0 || !summary.exportReady) {
    return { href: "/review-board", label: `Review ${summary.blocking || summary.open} item(s)` };
  }

  return { href: "/exports", label: "Export packet" };
}

function workflowStatus(model: SemesterModel, key: Exclude<WorkflowStepKey, "dashboard">) {
  const summary = reviewSummary(model);

  if (key === "courses") {
    return model.courses.length > 0 ? `${model.courses.length} course(s)` : "Start here";
  }

  if (key === "review") {
    if (summary.blocking > 0) return `${summary.blocking} blocker(s)`;
    if (summary.open > 0) return `${summary.open} optional`;
    return "Reviewed";
  }

  if (key === "schedule") {
    const meetingCount = model.courses.flatMap(exportableCourseMeetings).length;
    const eventCount = exportableEvents(model).length;
    return `${meetingCount} meeting(s), ${eventCount} date(s)`;
  }

  if (!summary.exportReady) return "Locked";
  return summary.warnings > 0 ? "Ready + warnings" : "Ready";
}

function statusTone(model: SemesterModel, key: Exclude<WorkflowStepKey, "dashboard">) {
  const summary = reviewSummary(model);

  if (key === "review" && summary.blocking > 0) return "destructive";
  if (key === "exports" && !summary.exportReady) return "secondary";
  if (key === "courses" && model.courses.length === 0) return "secondary";
  return "outline";
}

export function WorkflowGuidePanel({
  model,
  current,
}: {
  model: SemesterModel;
  current?: WorkflowStepKey;
}) {
  const nextAction = nextWorkflowAction(model);

  return (
    <Card className="sticky top-20">
      <CardHeader className="space-y-3">
        <div className="flex items-center gap-2">
          <LayoutDashboard className="h-5 w-5 text-fos-primary" aria-hidden="true" />
          <CardTitle className="text-lg">How this works</CardTitle>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          Future of STEM is one semester workspace. Add courses, review missing details, check the schedule, then export.
        </p>
        <Button asChild className="w-full justify-between">
          <Link href={nextAction.href}>
            Next: {nextAction.label}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2" aria-label="Semester workflow">
          {workflowSteps.map((step, index) => {
            const Icon = step.icon;
            const active = current === step.key;
            return (
              <Link
                key={step.key}
                href={step.href}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "grid grid-cols-[2rem_minmax(0,1fr)] gap-3 rounded-md border bg-background p-3 text-sm no-underline transition hover:border-fos-primary/50",
                  active && "border-fos-primary bg-fos-primary/5",
                )}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-fos-primary/10 text-xs font-semibold text-fos-primary">
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="flex items-start justify-between gap-2">
                    <span className="flex items-center gap-2 font-semibold text-foreground">
                      <Icon className="h-4 w-4 text-fos-primary" aria-hidden="true" />
                      {step.label}
                    </span>
                    <Badge variant={statusTone(model, step.key)} className="shrink-0 rounded-md">
                      {workflowStatus(model, step.key)}
                    </Badge>
                  </span>
                  <span className="mt-1 block leading-5 text-muted-foreground">{step.detail}</span>
                </span>
              </Link>
            );
          })}
        </div>
        <Separator />
        <div className="space-y-2 text-sm">
          <Link href="/schools/clemson" className="block font-medium no-underline hover:text-fos-primary">
            Clemson home
          </Link>
          <Link href="/privacy" className="flex items-center gap-2 font-medium no-underline hover:text-fos-primary">
            <LockKeyhole className="h-4 w-4" aria-hidden="true" />
            Privacy boundary
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export function WorkflowStepCards({
  model,
  current,
}: {
  model: SemesterModel;
  current?: WorkflowStepKey;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {workflowSteps.map((step, index) => {
        const Icon = step.icon;
        const active = current === step.key;
        const complete =
          (step.key === "courses" && model.courses.length > 0) ||
          (step.key === "review" && reviewSummary(model).open === 0) ||
          (step.key === "exports" && reviewSummary(model).exportReady);

        return (
          <Link
            key={step.key}
            href={step.href}
            aria-current={active ? "step" : undefined}
            className={cn(
              "grid min-h-44 gap-4 rounded-md border bg-card p-4 text-card-foreground no-underline transition hover:-translate-y-0.5 hover:border-fos-primary/50",
              active && "border-fos-primary bg-fos-primary/5",
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-fos-primary/10 text-sm font-semibold text-fos-primary">
                {complete ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : index + 1}
              </span>
              <Badge variant={statusTone(model, step.key)} className="rounded-md">
                {workflowStatus(model, step.key)}
              </Badge>
            </div>
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Icon className="h-5 w-5 text-fos-primary" aria-hidden="true" />
                <h2 className="text-base font-semibold">{step.label}</h2>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">{step.detail}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function taskAction(model: SemesterModel, key: Exclude<WorkflowStepKey, "dashboard">) {
  const summary = reviewSummary(model);

  if (key === "courses") return "Add or edit";
  if (key === "review") return summary.blocking > 0 ? "Fix blockers" : "Review details";
  if (key === "schedule") return "Check schedule";
  return summary.exportReady ? "Open exports" : "Review first";
}

function taskHelpText(model: SemesterModel, key: Exclude<WorkflowStepKey, "dashboard">) {
  const summary = reviewSummary(model);

  if (key === "courses") {
    return model.courses.length > 0
      ? "Courses exist, but you can still add another course or correct details."
      : "Start by adding the courses you are planning for the semester.";
  }

  if (key === "review") {
    if (summary.blocking > 0) return "Required items must be fixed before final exports unlock.";
    if (summary.open > 0) return "Only optional warnings remain. Review them if you need cleaner exports.";
    return "Everything needed for exports has been reviewed.";
  }

  if (key === "schedule") {
    return "Use this to check class meetings and add exams, finals, projects, and deadlines.";
  }

  return summary.exportReady
    ? "Exports are available from the reviewed semester model."
    : "Exports stay locked until Review Board blockers are resolved.";
}

export function WorkflowTaskList({ model }: { model: SemesterModel }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Semester checklist</CardTitle>
        <p className="text-sm leading-6 text-muted-foreground">
          Complete these tasks to build a usable semester packet. Each task has a status and one clear action.
        </p>
      </CardHeader>
      <CardContent>
        <ol className="divide-y rounded-md border">
          {workflowSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <li key={step.key} className="bg-background">
                <Link
                  href={step.href}
                  className="grid gap-3 p-4 no-underline transition hover:bg-fos-primary/5 md:grid-cols-[2.5rem_minmax(0,1fr)_auto] md:items-center"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-fos-primary/10 text-sm font-semibold text-fos-primary">
                    {index + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Icon className="h-5 w-5 text-fos-primary" aria-hidden="true" />
                      <h2 className="text-base font-semibold text-foreground">{step.label}</h2>
                      <Badge variant={statusTone(model, step.key)} className="rounded-md">
                        {workflowStatus(model, step.key)}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{taskHelpText(model, step.key)}</p>
                  </div>
                  <span className="flex items-center gap-2 text-sm font-semibold text-fos-primary md:justify-end">
                    {taskAction(model, step.key)}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
