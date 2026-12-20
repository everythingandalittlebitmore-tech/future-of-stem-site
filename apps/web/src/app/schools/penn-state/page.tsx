import { SchoolResourceHubPage } from "@/components/resources/school-resource-hub-page";
import { schoolHubs } from "@/lib/public-site/content";

export default function PennStateSchoolPage() {
  return <SchoolResourceHubPage hub={schoolHubs["penn-state"]} />;
}
