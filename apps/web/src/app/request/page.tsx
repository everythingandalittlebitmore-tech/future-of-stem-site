import { RequestScreen } from "@/components/forms/request-screen";
import { ClassPeriod } from "@/components/site/class-period";
import { OrionMark } from "@/components/site/orion-mark";
import { SitePage } from "@/components/site/page";
import { metadataFor } from "@/lib/site";
import "@/styles/screen.css";

export const metadata = metadataFor("/request");

export default function RequestPage() {
  return (
    <SitePage className="p-request" cta={false}>
      <RequestScreen>
        <p>You need a TV or projector we can plug a laptop into.</p>
        <ClassPeriod />
        <OrionMark id="request" />
      </RequestScreen>
    </SitePage>
  );
}
