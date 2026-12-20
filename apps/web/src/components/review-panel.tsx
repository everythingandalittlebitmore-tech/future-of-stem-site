import Link from "next/link";
import { AlertTriangle, CheckCircle2, FileDown, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { confirmReviewItemAction, ignoreReviewItemAction } from "@/server/actions";
import { reviewSummary } from "@/lib/semester/review";
import type { SemesterModel } from "@/lib/semester/types";

export function ReviewPanel({ model, compact = false }: { model: SemesterModel; compact?: boolean }) {
  const summary = reviewSummary(model);
  const openItems = model.reviewItems.filter((item) => item.status === "open");
  const items = compact ? openItems.slice(0, 5) : openItems;
  const blockingItems = items.filter((item) => item.severity === "blocking");
  const warningItems = items.filter((item) => item.severity !== "blocking");
  const readyCourses = model.courses.filter((course) => course.reviewState === "confirmed");

  function reviewItemCard(item: (typeof items)[number]) {
    const course = item.courseId ? model.courses.find((entry) => entry.id === item.courseId) : undefined;
    const editHref =
      item.targetType === "event" && item.targetId
        ? `/events/${item.targetId}/edit`
        : item.courseId
          ? `/courses/${item.courseId}/edit`
          : undefined;
    const mustEdit =
      item.severity === "blocking" &&
      (item.field === "code" ||
        item.field === "title" ||
        item.field === "meeting-days" ||
        item.field === "meeting-time" ||
        (item.field === "meeting" && item.targetType === "course"));
    const canRemoveFromExport = item.targetType === "event";
    const canSkip = item.severity !== "blocking";

    return (
      <div key={item.id} className="rounded-md border bg-background p-3">
        <div className="mb-2 flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 text-status-review" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold">{item.title}</p>
              {course ? (
                <Badge variant="outline" className="rounded-md">
                  {course.code || course.title}
                </Badge>
              ) : null}
            </div>
            <p className="text-xs leading-5 text-muted-foreground">{item.reason}</p>
            <Badge variant={item.severity === "blocking" ? "destructive" : "outline"} className="mt-2 rounded-md">
              {item.severity === "blocking" ? "Required for export" : "Optional review"}
            </Badge>
            {course ? (
              <div className="mt-2 rounded-md border bg-muted/30 p-2 text-xs text-muted-foreground">
                <p>
                  Source evidence: {course.sourceLabel}
                  {course.confidence ? ` / ${course.confidence} confidence` : ""}
                </p>
                {course.extractedAt ? <p>Extracted: {new Date(course.extractedAt).toLocaleString()}</p> : null}
                <p>Field: {item.field}</p>
              </div>
            ) : null}
            {item.suggestedValue ? <p className="mt-1 text-xs font-medium">Draft value: {item.suggestedValue}</p> : null}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {editHref ? (
            <Button asChild size="sm" variant={item.severity === "blocking" ? "default" : "outline"}>
              <Link href={editHref}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
                {item.severity === "blocking" ? "Fix item" : "Edit"}
              </Link>
            </Button>
          ) : null}
          {!mustEdit ? (
            <form action={confirmReviewItemAction}>
              <input type="hidden" name="reviewId" value={item.id} />
              <Button size="sm" type="submit" variant={item.severity === "blocking" ? "default" : "secondary"}>
                Confirm
              </Button>
            </form>
          ) : null}
          {canRemoveFromExport ? (
            <form action={ignoreReviewItemAction}>
              <input type="hidden" name="reviewId" value={item.id} />
              <Button size="sm" variant="outline" type="submit">
                Remove from export
              </Button>
            </form>
          ) : canSkip ? (
            <form action={ignoreReviewItemAction}>
              <input type="hidden" name="reviewId" value={item.id} />
              <Button size="sm" variant="outline" type="submit">
                Skip item
              </Button>
            </form>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-lg">Review Board</CardTitle>
          <Badge variant={summary.exportReady ? "default" : "destructive"} className="rounded-md">
            {summary.exportReady ? "Export ready" : `${summary.blocking} blocker(s)`}
          </Badge>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-md border bg-background p-2">
            <p className="font-semibold">{summary.open}</p>
            <p className="text-muted-foreground">Open</p>
          </div>
          <div className="rounded-md border bg-background p-2">
            <p className="font-semibold">{summary.confirmedCourses}/{summary.totalCourses}</p>
            <p className="text-muted-foreground">Courses</p>
          </div>
          <div className="rounded-md border bg-background p-2">
            <p className="font-semibold">{model.events.length}</p>
            <p className="text-muted-foreground">Dates</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <div className="flex items-start gap-3 rounded-md border bg-green-50 p-3 text-sm text-green-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4" aria-hidden="true" />
            <div>
              <p className="font-semibold">Exports unlocked</p>
              <p>Everything needed for exports has been reviewed.</p>
              <Button asChild size="sm" className="mt-3">
                <Link href="/exports">Open exports</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {blockingItems.length > 0 ? (
              <section className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-normal text-destructive">
                  Must fix before export
                </p>
                {blockingItems.map(reviewItemCard)}
              </section>
            ) : null}
            {warningItems.length > 0 ? (
              <section className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                  Warnings to review
                </p>
                {warningItems.map(reviewItemCard)}
              </section>
            ) : null}
            {!compact && readyCourses.length > 0 ? (
              <section className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">Ready</p>
                <div className="grid gap-2 md:grid-cols-2">
                  {readyCourses.map((course) => (
                    <div key={course.id} className="flex items-center gap-2 rounded-md border bg-green-50 p-3 text-sm text-green-900">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span className="font-medium">{course.code || course.title}</span>
                      <span className="text-green-800">reviewed</span>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        )}
        {compact && openItems.length > items.length ? (
          <a className="inline-flex items-center gap-2 text-sm font-medium" href="/review-board">
            <FileDown className="h-4 w-4" aria-hidden="true" />
            Review all {openItems.length} items
          </a>
        ) : null}
      </CardContent>
    </Card>
  );
}
