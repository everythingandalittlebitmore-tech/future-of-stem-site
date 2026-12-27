"use client";

import Link from "next/link";
import { useCallback, useMemo } from "react";
import { ContactScreen, type Field } from "@/components/forms/contact-screen";
import { emailRule, required, type Values } from "@/components/forms/use-contact-form";
import { isChapterId } from "@/lib/public-site/chapters";

const rules = {
  question: required("Write your question."),
  email: emailRule("Enter the email we should write back to."),
};
/** "Ask about this major" links here with the college too, since the same major differs from one to the next. */
const toPayload = (values: Values) => {
  const query = new URLSearchParams(window.location.search);
  const college = query.get("college") ?? "";
  return { kind: "question", question: values.question, major: values.major, email: values.email, ...(isChapterId(college) && query.get("major") === values.major ? { college } : {}) };
};
const ownEmail = ({ question }: Values) => ({ subject: "A question for a Clemson student", body: question ? `Hi,\n\n${question}` : "Hi,\n\n" });

export function AskScreen({ majors, children }: { majors: readonly { value: string; label: string }[]; children: React.ReactNode }) {
  const fields = useMemo<readonly Field[]>(() => [
    { name: "question", label: "Your question", kind: "area", rows: 7, hint: "The more specific, the better. Leave out anything private.", max: 4000 },
    { name: "major", label: "Which major is it about?", kind: "select", optional: true, options: majors, max: 120 },
    { name: "email", label: "Email for the answer", kind: "email", autoComplete: "email", max: 180 },
  ], [majors]);
  const prefill = useCallback((query: URLSearchParams): Values => {
    const wanted = query.get("major");
    const major = majors.find((option) => option.value === wanted || option.label === wanted);
    return major ? { major: major.value } : {};
  }, [majors]);
  return (
    <ContactScreen
      id="ask"
      title={<>Ask <br />a student</>}
      intro="Ask about a major, a class or getting ready for college. A Clemson student emails you back."
      fields={fields}
      rules={rules}
      send="Send question"
      toPayload={toPayload}
      prefill={prefill}
      ownEmail={ownEmail}
      sentTitle="Got it"
      sentIntro={(values) => <>We’ll answer at <b>{values.email}</b>. If you don’t see it, check your spam folder.</>}
      after={<p>While you wait, look through <Link className="link" href="/majors">majors at four colleges</Link>.</p>}
      again="Ask another question"
    >
      {children}
    </ContactScreen>
  );
}
