import { RequestScreen } from "@/components/forms/request-screen";
import { ClassPeriod } from "@/components/site/class-period";
import { SitePage } from "@/components/site/page";
import { metadataFor } from "@/lib/site";
import "@/styles/screen.css";

export const metadata = metadataFor("/request");

export default function RequestPage() {
  return (
    <SitePage className="p-request" cta={false}>
      <RequestScreen>
        <ClassPeriod talk="Choosing a STEM major, what college classes are like, how to study and ask for help." questions="Your students ask, we answer." />
        <dl>
          <div><dt>You need</dt><dd>A TV or projector we can plug a laptop into</dd></div>
          <div><dt>Students keep</dt><dd>A take-home recap</dd></div>
          <div><dt>Where we go</dt><dd>Schools within about an hour of Clemson. From spring 2027, Boston, Lowell and Boulder too. Farther away? Ask anyway.</dd></div>
        </dl>
      </RequestScreen>
    </SitePage>
  );
}
