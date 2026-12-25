import Link from "next/link";
import { External } from "@/components/site/icons";
import { SitePage } from "@/components/site/page";
import { ClassHelpList } from "@/components/tools/class-help-list";
import { classHelp } from "@/content/class-help";
import { metadataFor } from "@/lib/site";
import "@/styles/tools.css";

export const metadata = metadataFor("/tools/class-help");

const campus = [
  { name: "Academic Success Center", line: "Tutoring, study groups led by students who did well in the class, and one-on-one coaching.", href: "https://www.clemson.edu/asc/" },
  { name: "PEER and WISE", line: "Mentors and community for engineering students.", href: "https://www.clemson.edu/cecas/departments/peer-wise/" },
  { name: "Clemson Libraries", line: "Study spaces, course reserves, and help with research and citations.", href: "https://libraries.clemson.edu/" },
  { name: "Career Center", line: "Resumes, interviews, internships and co-ops.", href: "https://career.clemson.edu/" },
  { name: "Canvas and tech help", line: "Canvas, software, accounts and campus computers.", href: "https://www.clemson.edu/ccit/" },
];

export default function ClassHelpPage() {
  return (
    <SitePage cta="quiet" className="p-classes">
      <ClassHelpList classes={classHelp} />
      <section className="campus dark sec">
        <div className="wrap">
          <h2 className="h2">Real people on campus</h2>
          <ul>
            {campus.map((place) => (
              <li key={place.href}><a href={place.href} target="_blank" rel="noopener"><b>{place.name}</b><External size={22} /><span className="sr"> (opens in a new tab)</span></a><p>{place.line}</p></li>
            ))}
          </ul>
          <p className="stuck">Still stuck? <Link className="link" href="/ask">Ask a Clemson student</Link>.</p>
        </div>
      </section>
    </SitePage>
  );
}
