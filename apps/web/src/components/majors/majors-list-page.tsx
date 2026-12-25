import { MajorsBrowser } from "@/components/majors/majors-browser";
import { SitePage } from "@/components/site/page";
import { listingsFor } from "@/content/all-majors";
import { getSchoolDirectoryHref, schoolIds, schoolMajorDirectoryBySchool, schoolNames } from "@/content/school-major-directory";
import type { SchoolId } from "@/content/school-major-directory-types";
import "@/styles/majors.css";

export const siteOf = (page: string) => new URL(page).hostname.replace(/^www\./, "");

const schools = schoolIds.map((id) => ({ id, name: schoolNames[id], href: getSchoolDirectoryHref(id), site: siteOf(schoolMajorDirectoryBySchool[id][0].page) }));

/** The list of majors for one school. Clemson's is at /majors, the others at /majors/mcphs and so on. */
export function MajorsListPage({ school }: { school: SchoolId }) {
  return (
    <SitePage cta="quiet" className="p-majors">
      <MajorsBrowser key={school} school={schools.find((entry) => entry.id === school)!} schools={schools} majors={listingsFor(school)} />
    </SitePage>
  );
}
