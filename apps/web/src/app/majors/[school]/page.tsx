import type { Metadata } from "next";
import { MajorsListPage } from "@/components/majors/majors-list-page";
import { schoolIds } from "@/content/school-major-directory";
import type { SchoolId } from "@/content/school-major-directory-types";
import { metadataFor, type PagePath } from "@/lib/site";

type Props = { params: Promise<{ school: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => schoolIds.filter((school) => school !== "clemson").map((school) => ({ school }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return metadataFor(`/majors/${(await params).school}` as PagePath);
}

export default async function SchoolMajorsPage({ params }: Props) {
  return <MajorsListPage school={(await params).school as SchoolId} />;
}
