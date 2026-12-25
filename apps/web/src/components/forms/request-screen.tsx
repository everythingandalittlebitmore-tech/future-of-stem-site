"use client";

import Link from "next/link";
import { ContactScreen, type Field } from "@/components/forms/contact-screen";
import { emailRule, required, type Values } from "@/components/forms/use-contact-form";

const fields: readonly Field[] = [
  { name: "name", label: "Your name", autoComplete: "name", max: 120 },
  { name: "email", label: "Email", kind: "email", autoComplete: "email", max: 180 },
  { name: "school", label: "School, town and state", hint: "So we know which chapter is closest. Far from all of them? Ask anyway.", autoComplete: "organization", max: 200 },
  { name: "note", label: "Anything else?", kind: "area", hint: "Days that could work, or any questions.", optional: true, max: 2000 },
];
const rules = {
  name: required("Enter your name."),
  email: emailRule("Enter the email we should write back to."),
  school: required("Enter your school, town and state."),
};
const toPayload = (values: Values) => ({ kind: "talk", name: values.name, email: values.email, school: values.school, note: values.note });
const ownEmail = ({ name, school, note }: Values) => ({
  subject: `Talk request${school ? `: ${school}` : ""}`,
  body: ["Hi Niels,", `Could Future of STEM visit ${school || "my school"}?`, note, name].filter(Boolean).join("\n\n"),
});

export function RequestScreen({ children }: { children: React.ReactNode }) {
  return (
    <ContactScreen
      id="request"
      title={<>Request <br />a talk</>}
      intro="Free, in person, about 45 minutes. We’ll work out the details by email."
      fields={fields}
      rules={rules}
      send="Send request"
      toPayload={toPayload}
      ownEmail={ownEmail}
      note="This goes to Niels, who started Future of STEM. He’ll write back to find a day that works."
      sentTitle="Request sent"
      sentIntro={(values) => <>Thanks. We’ll write back to <b>{values.email}</b> to find a day. Nothing is booked yet.</>}
      sentExtra={
        <section>
          <h2>We’ll also ask about</h2>
          <ul className="ask"><li>A day and class time</li><li>How many students</li><li>A TV or projector to plug into</li></ul>
          <p className="spam">If our reply doesn’t show up, check your spam folder.</p>
        </section>
      }
      after={<p>While you wait, your students can look through <Link className="link" href="/majors">55 STEM majors</Link>.</p>}
      again="Request another talk"
    >
      {children}
    </ContactScreen>
  );
}
