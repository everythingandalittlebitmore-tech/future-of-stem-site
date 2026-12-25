import Link from "next/link";
import { SitePage } from "@/components/site/page";
import { CONTACT_EMAIL, mailTo } from "@/lib/public-site/chapters";
import { metadataFor } from "@/lib/site";
import "@/styles/plain.css";

export const metadata = metadataFor("/privacy");

export default function PrivacyPage() {
  return (
    <SitePage className="p-privacy">
      <section className="hero">
        <div className="wrap">
          <h1 className="h1">Privacy</h1>
          <p className="lead">We only get what you type into a form. There are no accounts, ads or visitor tracking.</p>
        </div>
      </section>
      <section className="terms">
        <div className="wrap">
          <div className="row">
            <h2 className="h3">What each form sends</h2>
            <div>
              <p>Every form goes to Niels Restrepo, who started Future of STEM, as an email.</p>
              <dl>
                <div><dt><Link className="link" href="/request">Request a talk</Link></dt><dd>Your name, email, school and town, the college you’re closest to, and your note if you leave one.</dd></div>
                <div><dt><Link className="link" href="/chapters/new">Start a chapter</Link></dt><dd>Your name, email, college, and your message if you leave one.</dd></div>
                <div><dt><Link className="link" href="/ask">Ask a student</Link></dt><dd>Your question, your email, and the major you picked. Niels may share it with another Future of STEM student who can answer it better.</dd></div>
                <div><dt>Talk feedback</dt><dd>Your rating, and anything you write or the school you name. We don’t ask who you are.</dd></div>
              </dl>
              <p>Please don’t put anything private in a question, like grades with your name on them.</p>
            </div>
          </div>
          <div className="row">
            <h2 className="h3">What stays on your device</h2>
            <div>
              <p>While you fill in a form, a draft is kept in that browser tab so a refresh doesn’t lose it. Once you send it, the tab remembers what you sent, so a refresh still shows it went. Closing the tab clears both.</p>
              <p>Semester Setup remembers your school, semester, year and time zone in your browser. Your schedule and syllabi never come to us. You give those to ChatGPT yourself, and OpenAI’s own privacy policy covers them there.</p>
            </div>
          </div>
          <div className="row">
            <h2 className="h3">Who else handles it</h2>
            <div>
              <p><a className="link" href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener">Resend</a> delivers our form emails, and <a className="link" href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google</a> runs the inbox they land in. <a className="link" href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener">Vercel</a> hosts the site and sees the usual technical details of a visit, like your IP address and browser.</p>
              <p>To stop spam, the site counts how many messages come from one connection. The count is gone within about ten minutes.</p>
            </div>
          </div>
          <div className="row">
            <h2 className="h3">Get something deleted</h2>
            <div>
              <p>Email <a className="link" href={mailTo("Privacy").href}>{CONTACT_EMAIL}</a> and tell us what to delete. The same address works for any question about this page.</p>
              <p className="date">Updated December 25, 2026</p>
            </div>
          </div>
        </div>
      </section>
    </SitePage>
  );
}
