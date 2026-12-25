import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/site/icons";
import { SitePage } from "@/components/site/page";
import { classHelp } from "@/content/class-help";
import { metadataFor } from "@/lib/site";
import "@/styles/tools.css";

export const metadata = metadataFor("/tools");

const files = [
  { label: "Grade calculator spreadsheet", href: "/tools/download/grade-calculator-template" },
  { label: "Semester workbook", href: "/tools/download/student-semester-toolkit" },
  { label: "Class calendar file", href: "/tools/download/class-calendar-csv" },
  { label: "Exam calendar file", href: "/tools/download/exam-calendar-csv" },
  { label: "Study reminder file", href: "/tools/download/study-reminders-csv" },
];

export default function ToolsPage() {
  return (
    <SitePage cta="quiet" className="p-tools" waitForHero>
      <section className="setup dark">
        <div className="wrap">
          <div className="copy">
            <h1 className="h1">Tools</h1>
            <h2 className="h2">Set up your whole semester at once</h2>
            <p>Give ChatGPT your schedule and syllabi with our templates, and get back a calendar, one combined syllabus and a grade calculator. It’s free, and you don’t need an account with us.</p>
            <div data-hero-action><Link className="btn" href="/tools/semester-setup">Open Semester Setup</Link></div>
          </div>
          <div className="papers">
            <Image src="/tools/screens/gpa-calculator.webp" alt="The semester GPA calculator, with a row for each class" width={1025} height={974} sizes="(min-width: 900px) 34vw, 70vw" priority />
            <Image src="/tools/screens/grade-calculator.webp" alt="The course grade calculator, with categories and weights" width={1037} height={971} sizes="(min-width: 900px) 34vw, 70vw" priority />
            <Image src="/tools/screens/combined-syllabus.webp" alt="The combined syllabus template, with course information, exams and important dates" width={1158} height={1026} sizes="(min-width: 900px) 34vw, 70vw" priority />
          </div>
        </div>
      </section>

      <section className="help sec">
        <div className="wrap">
          <div className="head">
            <h2 className="h2">Get help in a Clemson class</h2>
            <p className="lead">Free notes, videos and practice problems for {classHelp.length} classes, plus where to find a tutor.</p>
          </div>
          <ul className="codes">
            {classHelp.slice(0, 12).map((item) => <li key={item.code}><Link href={`/tools/class-help?q=${encodeURIComponent(item.code.split(" / ")[0])}`}><b>{item.code}</b><span>{item.title}</span></Link></li>)}
          </ul>
          <Link className="btn-2" href="/tools/class-help">See all {classHelp.length} classes<Arrow size={20} /></Link>
        </div>
      </section>

      <section className="files">
        <div className="wrap">
          <p>Or take the blank files: {files.map((file, index) => <span key={file.href}><a className="link" href={file.href} download>{file.label}</a>{index < files.length - 1 ? ", " : "."}</span>)}</p>
        </div>
      </section>
    </SitePage>
  );
}
