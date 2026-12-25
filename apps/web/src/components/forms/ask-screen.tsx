"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ContactScreen, type Field } from "@/components/forms/contact-screen";
import { emailRule, required, type Values } from "@/components/forms/use-contact-form";
import { createAskRequestId } from "@/lib/public-site/ask-routing";

const rules = {
  question: required("Write your question."),
  email: emailRule("Enter the email we should answer."),
};
const toPayload = (values: Values) => ({
  kind: "mentor",
  campusCode: "clemson",
  answerAreaId: values.major || "general",
  question: values.question,
  replyEmail: values.email,
  requestId: createAskRequestId(),
});
const ownEmail = ({ question }: Values) => ({ subject: "A question for a Clemson student", body: question ? `Hi,\n\n${question}` : "Hi,\n\n" });

export function AskScreen({ majors, children }: { majors: readonly { value: string; label: string }[]; children: React.ReactNode }) {
  const fields = useMemo<readonly Field[]>(() => [
    { name: "question", label: "Your question", kind: "area", rows: 6, hint: "The more specific, the better the answer. Leave out anything private, like your address or your grades with your name.", max: 4000 },
    { name: "major", label: "Which major is it about?", kind: "select", optional: true, options: majors, max: 120 },
    { name: "email", label: "Email for the answer", kind: "email", autoComplete: "email", max: 180 },
  ], [majors]);
  return (
    <ContactScreen
      id="ask"
      title={<>Ask <br />a student</>}
      intro="Clemson students answer these. Ask about a major, a class or getting ready for college, and one of us will email you back."
      fields={fields}
      rules={rules}
      send="Send question"
      toPayload={toPayload}
      ownEmail={ownEmail}
      sentTitle="Got it"
      sentIntro={(values) => <>We’ll answer at <b>{values.email}</b>. If you don’t see it, check your spam folder.</>}
      after={<p>While you wait, look through <Link className="link" href="/majors">55 STEM majors</Link>.</p>}
    >
      {children}
    </ContactScreen>
  );
}
