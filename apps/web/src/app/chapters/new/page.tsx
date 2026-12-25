import type { CSSProperties } from "react";
import { StartScreen } from "@/components/forms/start-screen";
import { SitePage } from "@/components/site/page";
import { chapters } from "@/lib/public-site/chapters";
import { metadataFor } from "@/lib/site";
import "@/styles/screen.css";

export const metadata = metadataFor("/chapters/new");

export default function StartChapterPage() {
  return (
    <SitePage cta="quiet" className="screen-light">
      <StartScreen>
        <h2>What a chapter does</h2>
        <p>College STEM students visit high schools near campus and talk about picking a major and getting ready for college. It’s free for the schools.</p>
        <h2>Where we are</h2>
        <ul className="where">
          {chapters.map((chapter) => (
            <li key={chapter.id} style={{ "--k": chapter.colors.card } as CSSProperties}>
              <b>{chapter.name}</b><span>{chapter.status === "founding" ? "Where it started" : "Starts spring 2027"}</span>
            </li>
          ))}
        </ul>
      </StartScreen>
    </SitePage>
  );
}
