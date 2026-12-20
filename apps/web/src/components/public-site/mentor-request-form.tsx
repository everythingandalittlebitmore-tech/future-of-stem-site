"use client";

import { useMemo, useRef, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { buildMailtoHref, contactEndpoint, isFosInboxConfigured } from "@/lib/public-site/email";
import { publicStatusCopy } from "@/content/public-copy";
import { contactFailureRecovery, questionTypes, stemTracks, urgencyLevels } from "@/lib/public-site/contact";
import { mentorRoutes } from "@/lib/public-site/content";
import { cn } from "@/lib/utils";

type MentorRequestFormProps = {
  schoolLabel?: string;
  schoolName?: string;
  defaultCourse?: string;
  defaultQuestion?: string;
  defaultQuestionType?: string;
  defaultTrack?: string;
};

const examplePrompts = [
  "What should I study for my first exam in this class?",
  "I need registration advice for next semester.",
  "Can a student who took this class tell me what to expect?",
] as const;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldLabelClass = "grid gap-1.5 font-mono text-[0.7rem] font-bold uppercase tracking-[0.1em] text-fos-ink";
const fieldInputClass =
  "h-11 border-fos-ink/30 bg-fos-cream/60 font-sans text-sm normal-case tracking-normal focus-visible:border-fos-primary";

export function MentorRequestForm({
  schoolLabel = "Clemson",
  schoolName = "Clemson University",
  defaultCourse = "",
  defaultQuestion = "",
  defaultQuestionType = "Professor or class tips",
  defaultTrack = "Math",
}: MentorRequestFormProps) {
  const [name, setName] = useState("");
  const [replyEmail, setReplyEmail] = useState("");
  const [routeLabel, setRouteLabel] = useState(defaultTrack);
  const [track, setTrack] = useState(defaultTrack);
  const [questionType, setQuestionType] = useState(defaultQuestionType);
  const [urgency, setUrgency] = useState("Not urgent");
  const [course, setCourse] = useState(defaultCourse);
  const [deadline, setDeadline] = useState("");
  const [question, setQuestion] = useState(defaultQuestion);
  const [tried, setTried] = useState("");
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<{ replyEmail?: string; question?: string }>({});
  const [sendState, setSendState] = useState<"idle" | "sending" | "sent" | "needs_setup" | "failed">("idle");
  const [sendMessage, setSendMessage] = useState("");
  const statusRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const questionRef = useRef<HTMLTextAreaElement>(null);

  const activeRoute = mentorRoutes.find((route) => route.label === routeLabel) ?? mentorRoutes[0];

  const subject = useMemo(() => {
    const coursePart = course.trim() ? ` - ${course.trim()}` : "";
    return `[FOS-ASK] ${schoolLabel} · ${track}: ${questionType}${coursePart}`;
  }, [course, questionType, schoolLabel, track]);

  const routeOwner = activeRoute.owner.replaceAll("Clemson", schoolLabel);

  const requestBody = useMemo(() => {
    return [
      "Future of STEM question",
      "",
      `School: ${schoolName}`,
      `STEM area: ${track}`,
      `Question type: ${questionType}`,
      `Urgency: ${urgency}`,
      `Suggested route: ${routeOwner}`,
      `Name: ${name || "[student name]"}`,
      `Reply email: ${replyEmail || "[student email]"}`,
      `Course or major: ${course || "[course or major]"}`,
      `Deadline: ${deadline || "[deadline or not urgent]"}`,
      "",
      "Question:",
      question || "[write the question here]",
      "",
      "What I already tried / where I am stuck:",
      tried || "[notes, links, syllabus text, or screenshot details]",
    ].join("\n");
  }, [course, deadline, name, question, questionType, replyEmail, routeOwner, schoolName, track, tried, urgency]);

  const mailtoHref = useMemo(() => buildMailtoHref(subject, requestBody), [requestBody, subject]);
  const inboxConfigured = isFosInboxConfigured();
  const fallbackInstruction = inboxConfigured
    ? 'Use "Open draft fallback" below to send it from your own email app.'
    : 'Use "Copy request text" below and send it through your preferred contact method.';

  function selectRoute(label: string) {
    setRouteLabel(label);
    if ((stemTracks as readonly string[]).includes(label)) {
      setTrack(label);
    } else if ((questionTypes as readonly string[]).includes(label)) {
      setQuestionType(label);
    } else if (label === "Start a chapter") {
      setQuestionType("Club or chapter question");
    }
  }

  function validate() {
    const nextErrors: { replyEmail?: string; question?: string } = {};
    if (!question.trim()) {
      nextErrors.question = "Write your question first, even one sentence helps.";
    }
    if (!replyEmail.trim()) {
      nextErrors.replyEmail = "Enter an email address for any reply.";
    } else if (!emailPattern.test(replyEmail.trim())) {
      nextErrors.replyEmail = "That email does not look right. Check for typos.";
    }
    setErrors(nextErrors);

    if (nextErrors.question) {
      questionRef.current?.focus();
    } else if (nextErrors.replyEmail) {
      emailRef.current?.focus();
    }

    return Object.keys(nextErrors).length === 0;
  }

  function clearForm() {
    setName("");
    setReplyEmail("");
    setCourse("");
    setDeadline("");
    setQuestion("");
    setTried("");
    setUrgency("Not urgent");
  }

  async function sendRequest() {
    if (!validate()) return;

    setSendState("sending");
    setSendMessage("");
    const response = await fetch(contactEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "mentor",
        schoolName,
        schoolLabel,
        track,
        questionType,
        urgency,
        name,
        replyEmail,
        course,
        deadline,
        question,
        tried,
        sourcePath: typeof window === "undefined" ? "" : window.location.pathname,
        website: "",
      }),
    }).catch(() => null);

    if (!response) {
      setSendState("failed");
      setSendMessage(`We could not reach the sending service. ${fallbackInstruction}`);
      scrollToStatus();
      return;
    }

    const result = await response.json().catch(() => ({}));
    if (response.ok && result.ok) {
      setSendState("sent");
      setSendMessage("");
      clearForm();
      scrollToStatus();
      return;
    }

    const recovery = contactFailureRecovery(result, fallbackInstruction);
    setSendState(recovery.state);
    setSendMessage(recovery.message);
    scrollToStatus();
  }

  function scrollToStatus() {
    window.setTimeout(() => {
      statusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${requestBody}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]">
      {/* Route directory: pick a lane */}
      <section aria-labelledby="mentor-route-heading" className="h-fit border-2 border-fos-ink/20 bg-white lg:sticky lg:top-24">
        <div className="border-b-2 border-fos-ink/15 px-4 py-3.5">
          <p className="fos-eyebrow text-fos-primary">Step 1 · Route it</p>
          <h2 id="mentor-route-heading" className="mt-1 text-lg font-extrabold">
            What is your question about?
          </h2>
        </div>
        <div className="max-h-[24rem] overflow-y-auto p-2 lg:max-h-[30rem]">
          {mentorRoutes.map((route, index) => (
            <button
              key={route.label}
              type="button"
              onClick={() => selectRoute(route.label)}
              aria-pressed={route.label === routeLabel}
              className={cn(
                "grid w-full min-h-11 grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-2 border-b border-fos-ink/8 px-2 py-2.5 text-left transition last:border-b-0",
                route.label === routeLabel ? "bg-fos-mint/70" : "hover:bg-fos-cream",
              )}
            >
              <span className="font-mono text-[0.66rem] font-bold text-fos-ink/70">{String(index + 1).padStart(2, "0")}</span>
              <span className="min-w-0">
                <span className="block text-sm font-bold">{route.label}</span>
                <span className="mt-0.5 block text-xs leading-4 text-fos-ink/70">{route.description}</span>
              </span>
              {route.label === routeLabel ? <CheckCircle2 className="h-4 w-4 text-fos-primary" aria-hidden="true" /> : <span aria-hidden="true" />}
            </button>
          ))}
        </div>
      </section>

      {/* The question slip */}
      <section
        aria-labelledby="mentor-slip-heading"
        className="relative border-2 border-fos-ink bg-white shadow-[8px_8px_0_rgba(0,107,99,0.18)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-fos-ink/25 bg-fos-cream px-5 py-3">
          <p className="fos-eyebrow text-fos-ink">Question slip · {schoolLabel}</p>
          <p className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.1em] text-fos-ink/70">
            {track} · {questionType}
          </p>
        </div>

        <div className="grid gap-4 p-5 md:grid-cols-2 md:p-6">
          <h2 id="mentor-slip-heading" className="text-2xl font-extrabold md:col-span-2 md:text-3xl">
            Describe what you need.
          </h2>

          <div className="grid gap-1.5 md:col-span-2">
            <label htmlFor="mentor-question" className={fieldLabelClass}>
              Question
            </label>
            <Textarea
              id="mentor-question"
              ref={questionRef}
              value={question}
              onChange={(event) => {
                setQuestion(event.target.value);
                if (errors.question) setErrors((current) => ({ ...current, question: undefined }));
              }}
              aria-invalid={errors.question ? true : undefined}
              className={cn(
                "min-h-36 resize-none border-fos-ink/30 bg-fos-cream/60 font-sans text-base normal-case tracking-normal focus-visible:border-fos-primary",
                errors.question && "border-fos-red",
              )}
              placeholder="Example: What should I study for my first MATH 1060 exam?"
            />
            {errors.question ? (
              <p role="alert" className="text-xs font-semibold text-fos-red">
                {errors.question}
              </p>
            ) : null}
          </div>

          <div className="md:col-span-2">
            <p className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.1em] text-fos-ink/70">Try an example prompt</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {examplePrompts.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setQuestion(example)}
                  className="min-h-11 border border-fos-ink/30 bg-fos-cream px-3 py-1.5 text-left text-sm font-medium text-fos-ink transition hover:border-fos-ink hover:bg-white"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-1.5 content-start">
            <label htmlFor="mentor-reply-email" className={fieldLabelClass}>
              Reply email
            </label>
            <Input
              id="mentor-reply-email"
              ref={emailRef}
              value={replyEmail}
              onChange={(event) => {
                setReplyEmail(event.target.value);
                if (errors.replyEmail) setErrors((current) => ({ ...current, replyEmail: undefined }));
              }}
              type="email"
              aria-invalid={errors.replyEmail ? true : undefined}
              placeholder="you@example.com"
              className={cn(fieldInputClass, errors.replyEmail && "border-fos-red")}
            />
            {errors.replyEmail ? (
              <p role="alert" className="text-xs font-semibold text-fos-red">
                {errors.replyEmail}
              </p>
            ) : null}
          </div>

          <label className={fieldLabelClass}>
            Name
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Optional" className={fieldInputClass} />
          </label>

          <label className={fieldLabelClass}>
            Course or major
            <Input
              value={course}
              onChange={(event) => setCourse(event.target.value)}
              placeholder="MATH 1060, optional"
              className={fieldInputClass}
            />
          </label>

          <label className={fieldLabelClass}>
            Deadline
            <Input
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
              placeholder="Friday, optional"
              className={fieldInputClass}
            />
          </label>

          <label className={fieldLabelClass}>
            STEM area
            <select
              value={track}
              onChange={(event) => setTrack(event.target.value)}
              className="h-11 rounded-md border border-fos-ink/30 bg-fos-cream/60 px-3 font-sans text-sm font-medium normal-case tracking-normal outline-none focus-visible:border-fos-primary"
            >
              {stemTracks.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>

          <label className={fieldLabelClass}>
            Question type
            <select
              value={questionType}
              onChange={(event) => setQuestionType(event.target.value)}
              className="h-11 rounded-md border border-fos-ink/30 bg-fos-cream/60 px-3 font-sans text-sm font-medium normal-case tracking-normal outline-none focus-visible:border-fos-primary"
            >
              {questionTypes.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>

          <label className={cn(fieldLabelClass, "md:col-span-2")}>
            How urgent is it
            <select
              value={urgency}
              onChange={(event) => setUrgency(event.target.value)}
              className="h-11 rounded-md border border-fos-ink/30 bg-fos-cream/60 px-3 font-sans text-sm font-medium normal-case tracking-normal outline-none focus-visible:border-fos-primary"
            >
              {urgencyLevels.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>

          <label className={cn(fieldLabelClass, "md:col-span-2")}>
            What you tried
            <Textarea
              value={tried}
              onChange={(event) => setTried(event.target.value)}
              className="min-h-24 resize-none border-fos-ink/30 bg-fos-cream/60 font-sans text-sm normal-case tracking-normal focus-visible:border-fos-primary"
              placeholder="What did you already try? Optional, but it helps a lot."
            />
          </label>

          <div className="border-l-4 border-fos-gold bg-fos-cream p-3 text-sm leading-6 md:col-span-2">
            <span className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.1em] text-fos-ink">How we&rsquo;ll review it</span>
            <span className="mt-0.5 block font-medium">{routeOwner}</span>
          </div>

          <div className="grid gap-3 md:col-span-2">
            <button
              type="button"
              onClick={sendRequest}
              disabled={sendState === "sending"}
              className="inline-flex h-12 items-center justify-center gap-2 border-2 border-fos-ink bg-fos-primary px-5 font-mono text-[0.74rem] font-bold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_#d9001b] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#d9001b] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {sendState === "sending" ? publicStatusCopy.sending : "Send to Future of STEM"}
            </button>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
              {inboxConfigured ? (
                <a href={mailtoHref} className="inline-flex min-h-11 items-center text-fos-primary underline underline-offset-4 hover:text-fos-ink">
                  Open draft fallback
                </a>
              ) : null}
              <button
                type="button"
                onClick={copyRequest}
                className="inline-flex min-h-11 items-center text-fos-primary underline underline-offset-4 hover:text-fos-ink"
              >
                {copied ? "Copied request" : "Copy request text"}
              </button>
            </div>
          </div>

          <div ref={statusRef} role={sendState === "sent" ? "status" : sendMessage ? "alert" : undefined} aria-live={sendState === "sent" ? "polite" : "assertive"} aria-atomic="true" className="md:col-span-2">
            {sendState === "sent" ? (
              <div className="border-2 border-fos-primary bg-fos-mint/60 p-4">
                <p className="flex items-center gap-2 font-heading text-lg font-extrabold">
                  <CheckCircle2 className="h-5 w-5 text-fos-primary" aria-hidden="true" />
                  Question sent.
                </p>
                <p className="mt-2 text-sm leading-6 text-fos-ink/80">
                  The Future of STEM inbox received your question. Any follow-up will use the reply email you provided.
                </p>
              </div>
            ) : sendMessage ? (
              <div className="border-2 border-fos-ink/20 bg-fos-cream p-3 text-sm font-medium text-fos-ink/80">{sendMessage}</div>
            ) : null}
          </div>

          <p className="text-xs leading-5 text-fos-ink/70 md:col-span-2">
            No account is needed. Submitting sends the details you enter through Future of STEM&apos;s email provider so the team can review and reply.
          </p>
        </div>
      </section>
    </div>
  );
}
