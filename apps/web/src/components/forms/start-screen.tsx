"use client";

import Link from "next/link";
import { ContactScreen, type Field } from "@/components/forms/contact-screen";
import { emailRule, required, type Values } from "@/components/forms/use-contact-form";

const fields: readonly Field[] = [
  { name: "name", label: "Your name", autoComplete: "name", max: 120 },
  { name: "email", label: "College email", kind: "email", autoComplete: "email", max: 180 },
  { name: "school", label: "Your college", autoComplete: "organization", max: 200 },
  { name: "note", label: "Anything you want to tell us or ask?", kind: "area", optional: true, max: 2000 },
];
const rules = {
  name: required("Enter your name."),
  email: emailRule("Enter the email we should write back to."),
  school: required("Enter your college."),
};
const toPayload = (values: Values) => ({ kind: "school_request", name: values.name, replyEmail: values.email, schoolName: values.school, schoolRequestNote: values.note });
const ownEmail = ({ name, school, note }: Values) => ({
  subject: `Starting a chapter${school ? ` at ${school}` : ""}`,
  body: ["Hi Niels,", `I’d like to start a Future of STEM chapter at ${school || "my college"}.`, note, name].filter(Boolean).join("\n\n"),
});

export function StartScreen({ children }: { children: React.ReactNode }) {
  return (
    <ContactScreen
      id="start"
      title={<>Start <br />a chapter</>}
      intro="Want Future of STEM at your college? Tell us where you are and we’ll talk it through."
      fields={fields}
      rules={rules}
      send="Send to Niels"
      toPayload={toPayload}
      ownEmail={ownEmail}
      note="Niels started Future of STEM at Clemson. This goes straight to him."
      sentTitle="Sent to Niels"
      sentIntro={(values) => <>Thanks. He’ll write back to <b>{values.email}</b>. If you don’t see it, check your spam folder.</>}
      after={<p>While you wait, see <Link className="link" href="/schools/umass-lowell">how the UMass Lowell chapter is starting</Link>.</p>}
    >
      {children}
    </ContactScreen>
  );
}
