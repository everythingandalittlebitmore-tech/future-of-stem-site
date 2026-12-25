import { MajorsBrowser } from "@/components/majors/majors-browser";
import { SitePage } from "@/components/site/page";
import { allMajors } from "@/content/all-majors";
import { metadataFor } from "@/lib/site";
import "@/styles/majors.css";

export const metadata = metadataFor("/majors");

export default function MajorsPage() {
  return <SitePage cta="quiet" className="p-majors"><MajorsBrowser majors={allMajors} /></SitePage>;
}
