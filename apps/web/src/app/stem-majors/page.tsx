import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MajorsSchoolChooser } from "@/components/major-discovery/majors-school-chooser";
import { MultiSchoolMajorDiscoveryApp } from "@/components/major-discovery/multi-school-major-discovery-app";
import {
  getSchoolDirectoryHref,
  getSchoolMajorRecord,
  schoolDirectoryDefinitions,
} from "@/content/school-major-directory";
import type { SchoolId } from "@/content/school-major-directory-types";
import { metadataFor } from "@/lib/site";

type MajorDiscoverySearchParams = Promise<{
  school?: string | string[];
  major?: string | string[];
}>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function isSchoolId(value: string): value is SchoolId {
  return Object.prototype.hasOwnProperty.call(schoolDirectoryDefinitions, value);
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: MajorDiscoverySearchParams;
}): Promise<Metadata> {
  const params = await searchParams;
  const school = firstValue(params.school);
  const base = metadataFor("/stem-majors");
  return school && school !== "clemson" ? { ...base, robots: { index: false, follow: false } } : base;
}

export default async function StemMajorsPage({
  searchParams,
}: {
  searchParams: MajorDiscoverySearchParams;
}) {
  const params = await searchParams;
  const requestedSchool = firstValue(params.school);
  const requestedMajor = firstValue(params.major);

  let schoolId: SchoolId;

  if (requestedSchool) {
    if (!isSchoolId(requestedSchool)) redirect("/stem-majors");
    schoolId = requestedSchool;
  } else if (requestedMajor && getSchoolMajorRecord("clemson", requestedMajor)) {
    schoolId = "clemson";
  } else if (requestedMajor) {
    redirect("/stem-majors");
  } else {
    return <MajorsSchoolChooser />;
  }

  if (requestedMajor && !getSchoolMajorRecord(schoolId, requestedMajor)) {
    redirect(getSchoolDirectoryHref(schoolId));
  }

  return <MultiSchoolMajorDiscoveryApp schoolId={schoolId} majorId={requestedMajor} />;
}