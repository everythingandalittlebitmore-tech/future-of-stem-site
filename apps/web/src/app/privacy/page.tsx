import Link from "next/link";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { privacySummaryCopy } from "@/content/public-copy";
import { photoCredits } from "@/lib/public-site/photo-credits";
import { hierarchyForPath } from "@/lib/site-hierarchy";

const rules = [
  {
    title: "No Future of STEM account",
    detail: "The public tools do not require a Future of STEM login, password, or student profile. Optional outside services may require their own account or sign-in; that does not create a Future of STEM account.",
  },
  {
    title: "Semester Setup files go directly to ChatGPT",
    detail: "Semester Setup does not accept uploads of your schedule, syllabi or completed workbooks. You download the original templates here and attach your materials directly in ChatGPT. Future of STEM does not receive or store those documents through this tool.",
  },
  {
    title: "Semester Setup saves only preferences",
    detail: "Semester Setup saves only your school, term, year and timezone preferences in this browser. Clear preferences removes those settings. It does not save course records, grades or ChatGPT replies. Data saved by the previous Semester Command Center is left in place; if detected, the setup page offers a separate action to delete that old data without deleting your downloaded files or Google Calendar events.",
  },
  {
    title: "Grade Planner work stays in session memory",
    detail: "The Grade Planner does not automatically save or sync your course. Pasted and entered grades stay in the current tab memory until you refresh, close the tab, or choose Finish and clear. On a shared device, someone may see the work while the tab remains open. Downloaded JSON backups and Excel workbooks remain in your device downloads or chosen folder after you finish and clear; remove those files with your device file manager when you no longer need them.",
  },
  {
    title: "External AI handoff is your choice",
    detail: "Copying a request or opening ChatGPT does not upload your files automatically. When you attach materials and send them in ChatGPT, OpenAI receives them under the terms and settings of your ChatGPT account or school workspace. Future of STEM does not run a hosted AI model for Semester Setup.",
  },
  {
    title: "Calendar transfers are deliberate",
    detail: "For Semester Setup, ChatGPT creates the calendar and completed workbooks. You download them from that chat. The calendar stays a file until you import it into your chosen calendar service. Semester Setup does not connect to your Google account or import events automatically. Files you download remain on your device until you delete them.",
  },
  {
    title: "Forms send what you type by email",
    detail: "The Ask, Request a presentation, Start a chapter and Presentation Feedback forms send the fields you enter, including your reply address, through a Vercel-hosted endpoint to Future of STEM by email. A presentation request goes to the team of the chapter you choose. Gmail handles Clemson Ask email; Resend sends presentation requests, chapter requests, Presentation Feedback and other contact email. The central Future of STEM mailbox is hosted by Gmail. Clemson Ask questions are also copied to the assigned student responder, who receives the question and your reply address. Future of STEM has not yet published a fixed mailbox deletion schedule, so do not submit sensitive personal, medical, financial, or disciplinary information.",
  },
  {
    title: "Contact forms use short-lived rate limiting",
    detail: "The contact endpoint converts the connection address into a one-way, instance-specific rate-limit key and keeps only that key and a request count in memory for up to about ten minutes on that server instance. The raw address is not retained in that counter, and the counter is not added to the semester workspace.",
  },
  {
    title: "Vercel processes standard hosting data",
    detail: "Vercel may process standard request information needed to serve and protect the site, such as IP address, browser details, timestamps, and error logs. Future of STEM does not claim or control Vercel's retention schedule.",
  },
  {
    title: "Analytics are not currently enabled",
    detail: "Future of STEM has not enabled Vercel Web Analytics or Speed Insights in this build. This notice must be updated before either service is enabled.",
  },
  {
    title: "Verify important decisions",
    detail: "AI-extracted dates and Future of STEM guidance can be wrong. Confirm deadlines, policies, degree requirements, and academic decisions in your school's official systems before acting.",
  },
] as const;

const summary = [
  "You don't need a Future of STEM account.",
  "Semester planning stays in your browser. You attach your own files in ChatGPT; they don't pass through Future of STEM.",
  "Forms send what you type, including your email address, to Future of STEM by email.",
  "Analytics are not turned on.",
] as const;

export default function PrivacyPage() {
  return (
    <main className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader breadcrumbs={hierarchyForPath("/privacy")} />

      <section className="relative flex-1 px-5 pb-14 pt-8 md:px-8 md:pb-20 md:pt-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-64 fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div className="relative mx-auto max-w-3xl">
          <h1 className="fos-page-title">Privacy</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-fos-ink/80">
            {privacySummaryCopy.opener}
          </p>
          <p className="mt-3 text-sm text-fos-ink/70">
            Effective September 14, 2026. Updated December 20, 2026 to add presentation requests and photo credits.
          </p>

          <section aria-labelledby="privacy-summary" className="mt-10 border-t-2 border-fos-ink pt-6">
            <h2 id="privacy-summary" className="text-2xl font-extrabold md:text-3xl">In short</h2>
            <ul className="mt-4 grid list-disc gap-2 pl-5 text-base leading-7 text-fos-ink/85 marker:text-fos-primary">
              {summary.map((line) => <li key={line}>{line}</li>)}
            </ul>
          </section>

          <section aria-labelledby="privacy-details" className="mt-12 border-t-2 border-fos-ink pt-6">
            <h2 id="privacy-details" className="text-2xl font-extrabold md:text-3xl">The details</h2>
            {rules.map((rule) => (
              <section key={rule.title} className="border-b border-fos-ink/20 py-5">
                <h3 className="font-heading text-xl font-bold">{rule.title}</h3>
                <p className="mt-1.5 text-base leading-7 text-fos-ink/80">{rule.detail}</p>
              </section>
            ))}
          </section>

          <section aria-labelledby="privacy-processors" className="mt-12 border-t-2 border-fos-ink pt-6">
            <h2 id="privacy-processors" className="text-2xl font-extrabold md:text-3xl">Services we use and questions</h2>
            <p className="mt-3 text-base leading-7 text-fos-ink/80">
              Hosting: <a className="font-semibold text-fos-primary underline underline-offset-4" href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noreferrer">Vercel privacy policy</a>.
              Email delivery and mailbox: <a className="font-semibold text-fos-primary underline underline-offset-4" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google privacy policy</a>{" and "}<a className="font-semibold text-fos-primary underline underline-offset-4" href="https://resend.com/legal/privacy-policy" target="_blank" rel="noreferrer">Resend privacy policy</a>.
              External AI and Google services apply their own terms when you choose to use them.
            </p>
            <p className="mt-3 text-base leading-7 text-fos-ink/80">
              Future of STEM does not currently publish a separate privacy mailbox.{" "}
              <Link href="/ask" className="font-semibold text-fos-primary underline underline-offset-4">Send a question</Link>
              {" "}and begin the message with &ldquo;Privacy.&rdquo; If delivery is unavailable, a copied draft has not been received.
            </p>
          </section>

          <section aria-labelledby="photo-credits" className="mt-12 border-t-2 border-fos-ink pt-6">
            <h2 id="photo-credits" className="text-2xl font-extrabold md:text-3xl">Photo credits</h2>
            <p className="mt-3 text-base leading-7 text-fos-ink/80">
              Campus photos come from Wikimedia Commons. They are resized and cropped for display, and photos under CC BY-SA
              stay under that licence.
            </p>
            <ul className="m-0 mt-4 list-none border-t border-fos-ink/20 p-0">
              {photoCredits.map((photo) => (
                <li key={photo.subject} className="border-b border-fos-ink/20 py-3 text-base leading-7">
                  <span className="font-semibold">{photo.subject}.</span>{" "}
                  <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="text-fos-primary underline underline-offset-4">{photo.author}</a>
                  {", "}
                  {photo.licenseUrl ? (
                    <a href={photo.licenseUrl} target="_blank" rel="noreferrer" className="text-fos-primary underline underline-offset-4">{photo.license}</a>
                  ) : photo.license}
                  .
                </li>
              ))}
            </ul>
            <p className="mt-4 text-base leading-7 text-fos-ink/80">
              Screenshots show this site&apos;s own pages. The presentation slide, the logo and the officer portraits are
              Future of STEM&apos;s own.
            </p>
          </section>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
