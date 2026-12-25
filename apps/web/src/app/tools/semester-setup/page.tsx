import Link from "next/link";
import { SemesterSetupApp } from "@/components/semester-setup/semester-setup-app";
import { Arrow } from "@/components/site/icons";
import { SitePage } from "@/components/site/page";
import { absoluteUrl, metadataFor } from "@/lib/site";
import "@/styles/semester-setup.css";

export const metadata = metadataFor("/tools/semester-setup");

const softwareData = { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Semester Setup", applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, url: absoluteUrl("/tools/semester-setup"), description: "Use ChatGPT and the original Excel templates to create a semester calendar, combined syllabus and grade calculator." };

export default async function SemesterSetupPage({ searchParams }: { searchParams: Promise<{ school?: string; tool?: string }> }) {
  const { school, tool } = await searchParams;
  return (
    <SitePage className="p-setup">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareData).replaceAll("<", "\\u003c") }} />
      <section className="hero dark">
        <div className="wrap">
          <Link className="crumb" href="/tools"><Arrow size={18} back /> Tools</Link>
          <h1 className="h1">Semester Setup</h1>
          <p className="lead">Turn your schedule and syllabi into a class calendar, a combined syllabus and a grade calculator with ChatGPT.</p>
        </div>
      </section>
      <SemesterSetupApp schoolId={school} tool={tool} />
    </SitePage>
  );
}
