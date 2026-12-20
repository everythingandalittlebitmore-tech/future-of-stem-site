import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMajorGuidePublicationRecord, getPublishedMajorGuideIds, isMajorGuidePublishable } from "@/content/major-guide-publication";
import { verifiedContentSources } from "@/content/source-registry";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { clemsonStemMajors } from "@/lib/clemson-stem-majors";
import { absoluteUrl } from "@/lib/site";
import { majorGuideParentHierarchy } from "@/lib/site-hierarchy";

export function generateStaticParams() {
  return getPublishedMajorGuideIds().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const publication = getMajorGuidePublicationRecord(slug);
  const major = clemsonStemMajors.find((candidate) => candidate.id === slug);
  if (!publication || !major || !isMajorGuidePublishable(publication)) {
    return { title: "Major guide not published | Future of STEM", robots: { index: false, follow: false } };
  }
  const title = `${major.name} at Clemson | Future of STEM`;
  const description = `Review verified Clemson curriculum and U.S. government career sources for ${major.name}.`;
  return {
    title,
    description,
    alternates: { canonical: `/stem-majors/${slug}` },
    openGraph: { title, description, url: absoluteUrl(`/stem-majors/${slug}`) },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function MajorGuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const publication = getMajorGuidePublicationRecord(slug);
  const major = clemsonStemMajors.find((candidate) => candidate.id === slug);
  if (!publication || !major || !isMajorGuidePublishable(publication)) notFound();
  const sources = publication.sourceIds
    .map((sourceId) => verifiedContentSources.find((source) => source.id === sourceId))
    .filter((source): source is NonNullable<typeof source> => Boolean(source));

  return (
    <div className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader
        breadcrumbs={majorGuideParentHierarchy("clemson", "Clemson", "/stem-majors?school=clemson")}
        cta={{ label: "Ask Future of STEM", href: "/ask?school=clemson" }}
      />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 md:px-8 md:py-14">
        <p className="fos-eyebrow mt-8 text-fos-primary">Verified Clemson major guide</p>
        <h1 className="mt-3 text-[clamp(2.4rem,7vw,4.8rem)] font-extrabold leading-[0.95] tracking-tight">{major.name}</h1>
        <p className="mt-5 max-w-3xl border-l-4 border-fos-gold pl-4 text-lg leading-8">
          This page publishes only the curriculum and career information supported by the official sources below. Future of STEM is independent and is not affiliated with or endorsed by Clemson University.
        </p>
        <section className="mt-10 border-2 border-fos-ink/70 bg-white p-6 shadow-[5px_5px_0_rgba(22,33,31,0.12)]" aria-labelledby="guide-sources">
          <h2 id="guide-sources" className="text-2xl font-extrabold">Verified sources</h2>
          <ul className="mt-5 space-y-4">
            {sources.map((source) => (
              <li key={source.id}>
                <a href={source.url} target="_blank" rel="noreferrer" className="font-bold text-fos-primary underline underline-offset-4">{source.title}</a>
                <p className="mt-1 text-sm text-fos-ink/70">{source.publisher} · reviewed {source.verifiedAt} · review again by {source.reviewBy}</p>
              </li>
            ))}
          </ul>
        </section>
        <p className="mt-8 text-sm text-fos-ink/65">Reviewed by {publication.reviewedBy} on {publication.verifiedAt}.</p>
      </main>
      <SiteFooter />
    </div>
  );
}
