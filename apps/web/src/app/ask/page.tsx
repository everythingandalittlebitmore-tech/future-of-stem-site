import type { Metadata } from "next";
import { MinimalAskPage } from "@/components/public-site/minimal-ask-page";
import { metadataFor } from "@/lib/site";

type AskPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({ searchParams }: AskPageProps): Promise<Metadata> {
  const params = await searchParams;
  const school = firstValue(params?.school);
  const base = metadataFor("/ask");
  return school && school !== "clemson" ? { ...base, robots: { index: false, follow: false } } : base;
}

export default async function AskRoutePage({ searchParams }: AskPageProps) {
  const params = await searchParams;
  const reviewMode = firstValue(params?.mode) === "review";

  return (
    <MinimalAskPage
      schoolSlug={firstValue(params?.school)}
      initialMajor={reviewMode ? undefined : firstValue(params?.major)}
      reviewMode={reviewMode}
    />
  );
}
