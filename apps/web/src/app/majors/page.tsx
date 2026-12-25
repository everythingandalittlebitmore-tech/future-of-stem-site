import { MajorsListPage } from "@/components/majors/majors-list-page";
import { metadataFor } from "@/lib/site";

export const metadata = metadataFor("/majors");

export default function MajorsPage() {
  return <MajorsListPage school="clemson" />;
}
