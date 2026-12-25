import Image from "next/image";
import { AskIdeas } from "@/components/forms/ask-ideas";
import { AskScreen } from "@/components/forms/ask-screen";
import { SitePage } from "@/components/site/page";
import { allMajors } from "@/content/all-majors";
import { getChapter } from "@/lib/public-site/chapters";
import { metadataFor } from "@/lib/site";
import "@/styles/screen.css";

export const metadata = metadataFor("/ask");

const majors = allMajors.map((major) => ({ value: major.name, label: major.name }));

const ideas = [
  "What’s a normal week like in mechanical engineering?",
  "Is computer science mostly coding?",
  "I like biology but not math. What should I look at?",
  "What should I do the summer before college?",
];

export default function AskPage() {
  return (
    <SitePage cta="quiet" className="screen-gold">
      <AskScreen majors={majors}>
        <figure className="answerers">
          <div>{getChapter("clemson").leaders.map((leader) => <Image key={leader.name} src={leader.portrait} alt={leader.name} width={300} height={375} />)}</div>
          <figcaption>Niels, Caleb and Drake run the Clemson chapter.</figcaption>
        </figure>
        <div className="ideas-block">
          <h2>Stuck? Start with one of these.</h2>
          <AskIdeas ideas={ideas} />
        </div>
      </AskScreen>
    </SitePage>
  );
}
