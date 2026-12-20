import { SemesterSetupApp } from "@/components/semester-setup/semester-setup-app";
import Link from "next/link";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { absoluteUrl } from "@/lib/site";
import { hierarchyForPath } from "@/lib/site-hierarchy";

const softwareData = { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Semester Setup", applicationCategory: "EducationalApplication", url: absoluteUrl("/tools/semester-command-center"), description: "Use ChatGPT and the original Excel templates to create a semester calendar, combined syllabus and grade calculator." };

export default async function SemesterCommandCenterPage({ searchParams }: { searchParams: Promise<{ school?: string; tool?: string }> }) {
  const { school, tool } = await searchParams;
  return (
    <>
      <script type="application/ld+json">
        {JSON.stringify(softwareData).replaceAll("<", "\\u003c")}
      </script>
      <div className="flex min-h-screen flex-col bg-fos-paper">
        <SiteHeader breadcrumbs={hierarchyForPath("/tools/semester-command-center")} />
        <div className="flex-1">
          <SemesterSetupApp schoolId={school} tool={tool} />
          <nav aria-label="Other student tools" className="mx-auto max-w-5xl px-5 pb-10">
            <Link className="inline-flex min-h-11 items-center font-semibold underline" href={school ? `/tools?school=${encodeURIComponent(school)}` : "/tools"}>
              Browse all student tools
            </Link>
          </nav>
        </div>
        <SiteFooter />
      </div>
    </>
  );
}
