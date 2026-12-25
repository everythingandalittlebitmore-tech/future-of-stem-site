import Image from "next/image";
import { AskScreen } from "@/components/forms/ask-screen";
import { SitePage } from "@/components/site/page";
import { schoolMajorDirectoryBySchool } from "@/content/school-major-directory";
import { getChapter } from "@/lib/public-site/chapters";
import { metadataFor } from "@/lib/site";
import "@/styles/screen.css";

export const metadata = metadataFor("/ask");

const majors = schoolMajorDirectoryBySchool.clemson
  .map((major) => ({ value: major.officialName, label: major.officialName }))
  .sort((a, b) => a.label.localeCompare(b.label));

export default function AskPage() {
  return (
    <SitePage className="screen-gold">
      <AskScreen majors={majors}>
        <figure className="answerers">
          <div>{getChapter("clemson").leaders.map((leader) => <Image key={leader.name} src={leader.portrait} alt={leader.name} width={300} height={375} />)}</div>
          <figcaption>Niels, Caleb and Drake run the Clemson chapter.</figcaption>
        </figure>
        <h2>Good things to ask</h2>
        <ul className="examples">
          <li>What’s the difference between two majors I’m stuck on?</li>
          <li>What does a week in this major feel like?</li>
          <li>What should I do the summer before college?</li>
          <li>How do I study for a class like this one?</li>
        </ul>
      </AskScreen>
    </SitePage>
  );
}
