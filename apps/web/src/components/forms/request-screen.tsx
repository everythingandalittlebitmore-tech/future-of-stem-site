"use client";

import Link from "next/link";
import { ContactScreen, type Field } from "@/components/forms/contact-screen";
import { emailRule, required, type Values } from "@/components/forms/use-contact-form";
import { chapters, isChapterId, NO_COLLEGE } from "@/lib/public-site/chapters";
import { talkSubject } from "@/lib/public-site/contact";

const colleges = [
  ...chapters.map((chapter) => ({ value: chapter.id, label: chapter.college, sub: chapter.state, note: chapter.status === "new" ? "Starts spring 2027" : undefined })),
  { value: NO_COLLEGE, label: "None of these" },
];
const fields: readonly Field[] = [
  { name: "name", label: "Your name", autoComplete: "name", max: 120 },
  { name: "email", label: "Email", kind: "email", autoComplete: "email", max: 180 },
  { name: "school", label: "School and town", autoComplete: "organization", max: 200 },
  { name: "college", label: "What college are you closest to?", hint: "We visit schools within about an hour of these.", kind: "choice", look: "places", optional: true, options: colleges, max: 20 },
  { name: "note", label: "Anything else?", kind: "area", optional: true, max: 2000 },
];
const rules = {
  name: required("Enter your name."),
  email: emailRule("Enter the email we should write back to."),
  school: required("Enter your school and town."),
};
const toPayload = ({ name, email, school, college, note }: Values) => ({ kind: "talk", name, email, school, college, note });
/** A chapter's page links here with its own college, so it's already picked. */
const prefill = (query: URLSearchParams): Values => {
  const college = query.get("college") ?? "";
  return isChapterId(college) ? { college } : {};
};
const ownEmail = ({ name, school, college, note }: Values) => ({
  subject: talkSubject(school, college),
  body: ["Hi Niels,", `Could Future of STEM visit ${school || "my school"}?`, college ? `Closest college: ${colleges.find((option) => option.value === college)?.label}` : "", note, name].filter(Boolean).join("\n\n"),
});

/** Only promises what we can do: no visit for someone who may be too far away, and nothing before spring 2027 for a new chapter. */
const sentIntro = ({ email, college }: Values) => {
  const spam = "If you don’t see our reply, check your spam folder.";
  if (college === NO_COLLEGE) return <>You may be too far for us to visit. We’ll write to <b>{email}</b> either way. {spam}</>;
  const chapter = chapters.find((entry) => entry.id === college);
  const day = chapter ? ` to pick a day${chapter.status === "new" ? " from spring 2027 on" : ""}` : "";
  return <>We’ll write to <b>{email}</b>{day}. Nothing is booked yet. {spam}</>;
};

export function RequestScreen({ children }: { children: React.ReactNode }) {
  return (
    <ContactScreen
      id="request"
      title={<>Request <br />a talk</>}
      intro="Free, in person, about 45 minutes."
      fields={fields}
      rules={rules}
      send="Send request"
      toPayload={toPayload}
      prefill={prefill}
      ownEmail={ownEmail}
      note="Niels reads these and writes back."
      sentTitle="Request sent"
      sentIntro={sentIntro}
      after={<p>While you wait, your students can look through <Link className="link" href="/majors">majors at four colleges</Link>.</p>}
      again="Request another talk"
    >
      {children}
    </ContactScreen>
  );
}
