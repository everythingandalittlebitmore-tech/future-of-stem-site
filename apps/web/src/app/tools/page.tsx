import { ToolsLandingPage } from "@/components/tools/tools-landing-page";

const supportedSchools = new Set(["clemson", "penn-state", "umass-lowell"]);

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ school?: string | string[] }>;
}) {
  const requestedSchool = (await searchParams).school;
  const schoolId =
    typeof requestedSchool === "string" && supportedSchools.has(requestedSchool)
      ? requestedSchool
      : undefined;

  return <ToolsLandingPage schoolId={schoolId} />;
}