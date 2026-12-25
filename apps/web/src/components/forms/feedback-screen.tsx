"use client";

import Link from "next/link";
import { ContactScreen, type Field } from "@/components/forms/contact-screen";
import { required, type Values } from "@/components/forms/use-contact-form";
import { feedbackChoices } from "@/lib/public-site/feedback-choices";

const fields: readonly Field[] = [
  { name: "rating", label: "Was it useful?", kind: "choice", options: feedbackChoices, max: 1 },
  { name: "feedback", label: "What should we change?", kind: "area", rows: 5, optional: true, max: 4000 },
  { name: "school", label: "Your high school", autoComplete: "off", optional: true, max: 200 },
];
const rules = { rating: required("Pick one.") };
const toPayload = (values: Values, visit: string) => ({ kind: "feedback", rating: Number(values.rating), feedback: values.feedback, school: values.school, visit });

export function FeedbackScreen() {
  return (
    <ContactScreen
      id="feedback"
      title={<>How was <br />the talk?</>}
      intro="It’s quick, and we don’t ask for your name."
      fields={fields}
      rules={rules}
      send="Send feedback"
      art
      toPayload={toPayload}
      sentTitle="Thank you"
      sentIntro={() => "This goes straight to Niels, who started the club."}
      after={<p>Want to keep going? Look through <Link className="link" href="/majors">majors at four colleges</Link>, or <Link className="link" href="/ask">ask a student</Link>.</p>}
      again="Send more feedback"
    />
  );
}
