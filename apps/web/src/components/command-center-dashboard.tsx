import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardCheck, FileDown, GraduationCap, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { CourseCard } from "@/components/course-card";
import { nextWorkflowAction, WorkflowTaskList } from "@/components/workflow-guide";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatEventDate } from "@/lib/semester/model";
import { reviewSummary } from "@/lib/semester/review";
import type { SemesterModel } from "@/lib/semester/types";

export function CommandCenterDashboard({ model }: { model: SemesterModel }) {
  const summary = reviewSummary(model);
  const heroAction = nextWorkflowAction(model);
  const sortedEvents = [...model.events].sort((first, second) => first.startsAt.localeCompare(second.startsAt));
  const extractedCourses = model.courses.filter((course) => course.sourceKind === "file" || course.sourceKind === "paste" || course.sourceKind === "sample").length;
  const gradingCount = model.courses.reduce((count, course) => count + course.grading.length, 0);
  const packetReady = summary.exportReady ? "Ready" : `${summary.blocking} blocker(s)`;

  return (
    <AppShell>
      <section className="mb-6 overflow-hidden rounded-md border bg-background">
        <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="p-5 lg:p-6">
            <Badge className="mb-3 rounded-md bg-fos-primary text-fos-primary-foreground">Semester dashboard</Badge>
            <h1 className="text-3xl font-semibold tracking-normal text-foreground md:text-4xl">
              Clemson Semester Command Center
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
              Upload or paste syllabus details, review what was extracted, then use the generated schedule and packet.
              Works without a student login while still behaving like a real semester organizer.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild size="lg" className="justify-between">
                <Link href={heroAction.href}>
                  Next: {heroAction.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/courses/intake">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Extract syllabus
                </Link>
              </Button>
            </div>
          </div>
          <div className="border-t bg-fos-primary/5 p-5 lg:border-l lg:border-t-0">
            <p className="text-sm font-semibold text-fos-primary">Semester snapshot</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { label: "Courses", value: model.courses.length, icon: GraduationCap },
                { label: "Extracted", value: extractedCourses, icon: Sparkles },
                { label: "Dates", value: model.events.length, icon: CalendarDays },
                { label: "Packet", value: packetReady, icon: FileDown },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-md border bg-background p-3">
                    <Icon className="mb-2 h-4 w-4 text-fos-primary" aria-hidden="true" />
                    <p className="text-lg font-semibold">{item.value}</p>
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="h-5 w-5 text-fos-primary" aria-hidden="true" />
              Semester calendar preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {sortedEvents.slice(0, 6).map((event) => {
                const course = model.courses.find((item) => item.id === event.courseId);
                return (
                  <Link
                    key={event.id}
                    href={`/events/${event.id}/edit`}
                    className="grid gap-3 rounded-md border bg-background p-3 text-sm no-underline hover:border-fos-primary/50 md:grid-cols-[7rem_minmax(0,1fr)_auto]"
                  >
                    <span className="font-medium text-fos-primary">
                      {formatEventDate(event, model.workspace.timezone).split(",").slice(0, 2).join(",")}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{event.title}</span>
                      <span className="text-muted-foreground">{course?.code ?? "Course"} / {event.kind}</span>
                    </span>
                    <Badge variant={event.reviewState === "confirmed" ? "default" : "outline"} className="w-fit rounded-md">
                      {event.reviewState.replace("_", " ")}
                    </Badge>
                  </Link>
                );
              })}
              {sortedEvents.length === 0 ? (
                <p className="rounded-md border bg-muted/30 p-3 text-sm text-muted-foreground">
                  No extracted dates yet. Add syllabus content to build the calendar.
                </p>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardCheck className="h-5 w-5 text-fos-primary" aria-hidden="true" />
              Readiness
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Open review items</span>
              <span className="font-semibold">{summary.open}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Grade weights found</span>
              <span className="font-semibold">{gradingCount}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Export readiness</span>
              <span className="font-semibold">{summary.exportReady ? "Ready" : "Needs review"}</span>
            </div>
            <Button asChild className="w-full">
              <Link href={summary.exportReady ? "/exports" : "/review-board"}>
                {summary.exportReady ? "Open exports" : "Review blockers"}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      <WorkflowTaskList model={model} />

      <section className="mt-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Class profiles</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Each class profile shows the data feeding the schedule, grade packet, and exports.
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/courses/intake">Add syllabus or course</Link>
          </Button>
        </div>
        <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {model.courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>
    </AppShell>
  );
}
