import { SitePage } from "@/components/site/page";
import "@/styles/plain.css";

/** Page not found, and the page people see if something breaks: one of the logo's nodes has left its orbit. */
export function Lost({ title, line, children }: { title: string; line: string; children: React.ReactNode }) {
  return (
    <SitePage className="p-lost dark">
      <svg className="space" viewBox="0 0 900 900" fill="none" aria-hidden="true" focusable="false">
        <g stroke="#83d7cf" strokeOpacity=".5">
          <circle cx="450" cy="450" r="150" strokeWidth="2" />
          <circle cx="450" cy="450" r="262" strokeWidth="3" strokeDasharray="2 13" strokeLinecap="round" />
          <ellipse cx="450" cy="450" rx="404" ry="330" strokeWidth="2" transform="rotate(-24 450 450)" />
          <circle cx="450" cy="450" r="20" strokeWidth="7" />
        </g>
        <g stroke="#16211f" strokeWidth="4">
          <circle cx="264" cy="264" r="24" fill="#83d7cf" />
          <circle cx="688" cy="341" r="19" fill="#d7a23a" />
          <circle cx="198" cy="517" r="16" fill="#c8eee9" />
        </g>
        <circle cx="590" cy="768" r="27" stroke="#83d7cf" strokeOpacity=".7" strokeWidth="2.5" strokeDasharray="5 7" />
        <path d="M612 748C668 702 752 690 806 622" stroke="#d9001b" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
        <circle className="stray" cx="822" cy="600" r="27" fill="#d9001b" stroke="#16211f" strokeWidth="4" />
      </svg>
      <div className="wrap">
        <h1 className="h1">{title}</h1>
        <p className="lead">{line}</p>
        <div className="ways">{children}</div>
      </div>
    </SitePage>
  );
}
