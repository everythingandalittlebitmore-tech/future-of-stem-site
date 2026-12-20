import Link from "next/link";
import { CalendarDays, Gauge, MapPin, Sparkles, UserRound } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import type { CourseModel } from "@/lib/semester/types";

export function CourseCard({ course }: { course: CourseModel }) {
  return (
    <Card className="overflow-hidden">
      <div className="h-1" style={{ backgroundColor: course.color }} />
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-muted-foreground">{course.code}</p>
            <CardTitle className="text-base">{course.title}</CardTitle>
          </div>
          <StatusBadge state={course.reviewState} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="grid gap-2 text-muted-foreground">
          <p className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {course.sourceLabel}
            {course.confidence ? ` / ${course.confidence} confidence` : ""}
          </p>
          <p className="flex items-center gap-2">
            <UserRound className="h-4 w-4" aria-hidden="true" />
            {course.instructor || "Instructor missing"}
          </p>
          {course.meetings.length > 0 ? (
            course.meetings.map((meeting) => (
              <p key={meeting.id} className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                {meeting.days.join("/")} {meeting.startTime}-{meeting.endTime}
              </p>
            ))
          ) : (
            <p className="flex items-center gap-2 text-status-missing">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Meeting pattern missing
            </p>
          )}
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {course.meetings[0]?.location || "Location missing"}
          </p>
        </div>
        {course.grading.length > 0 ? (
          <div className="rounded-md border bg-muted/30 p-3">
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
              Grade weights
            </p>
            <div className="flex flex-wrap gap-2">
              {course.grading.slice(0, 4).map((item) => (
                <span key={`${item.label}-${item.weight}`} className="rounded-md bg-background px-2 py-1 text-xs">
                  {item.label}: {item.weight}%
                </span>
              ))}
            </div>
          </div>
        ) : null}
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link href={`/courses/${course.id}/edit`}>Edit course details</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
