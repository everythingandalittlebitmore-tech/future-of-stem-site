import Image from "next/image";
import Link from "next/link";
import { Orbits } from "@/components/site/orbits";
import { chapters, mailTo } from "@/lib/public-site/chapters";

const groups = [
  { title: "Teachers", links: [["Request a talk", "/request"], ["About the talk", "/#talk"], ["Tell us how it went", "/feedback"]] },
  { title: "Students", links: [["Majors", "/majors"], ["Ask a student", "/ask"], ["Semester Setup", "/tools/semester-setup"], ["Class help", "/tools/class-help"]] },
  { title: "Chapters", links: [...chapters.map((chapter) => [chapter.name, chapter.href]), ["Start a chapter", "/chapters/new"]] },
] as const;

export function SiteFooter({ request }: { request: string }) {
  const email = mailTo();
  return (
    <footer className="ft dark">
      <Orbits />
      <div className="wrap">
        <div className="top">
          <p className="sign">Built by students,<br />for students.</p>
          <nav className="cols" aria-label="Footer">
            {groups.map((group) => (
              <div key={group.title}>
                <h2>{group.title}</h2>
                <ul>{group.links.map(([label, href]) => <li key={href}><Link href={href === "/request" ? request : href} prefetch={false}>{label}</Link></li>)}</ul>
              </div>
            ))}
            <div>
              <h2>Contact</h2>
              <ul>
                <li><a href={email.href}>{email.address}</a></li>
                <li><Link href="/team" prefetch={false}>Our team</Link></li>
                <li><Link href="/privacy" prefetch={false}>Privacy</Link></li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="base">
          <span className="pill"><Image src="/fos-logo-mark.png" alt="Future of STEM" width={196} height={80} /></span>
          <span>A club run by students, started at Clemson University.</span>
        </div>
      </div>
      <div className="stripe" aria-hidden="true" />
    </footer>
  );
}
