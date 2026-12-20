import type { Metadata } from "next";
import { GradePlannerApp } from "@/components/grade-planner/grade-planner-app";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { hierarchyForPath } from "@/lib/site-hierarchy";

export const metadata: Metadata = {
  title: "Grade Planner | Future of STEM",
  description:
    "Paste or enter one ordinary-points course, review every grade, plan what you need for a target, and export locally.",
};

export default function GradePlannerPage() {
  return (
    <div className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader breadcrumbs={hierarchyForPath("/tools/grade-planner")} />
      <main className="flex-1">
        <GradePlannerApp />
      </main>
      <SiteFooter />
    </div>
  );
}
