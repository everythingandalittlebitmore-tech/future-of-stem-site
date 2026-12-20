"use client";

import Link from "next/link";
import { type FormEvent, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { PresentationFeedbackForm } from "@/components/public-site/presentation-feedback-form";
import { contactFailureRecovery, type ContactResponse } from "@/lib/public-site/contact";
import { contactEndpoint } from "@/lib/public-site/email";
import { createAskRequestId } from "@/lib/public-site/ask-routing";
import { cn } from "@/lib/utils";

export type AskMajorOption = { id: string; name: string; affiliation: string; summary: string };

type MinimalAskFormProps = {
  majors: AskMajorOption[];
  initialMajorId?: string;
  initialQuestion?: string;
  reviewMode?: boolean;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const labelClass = "block font-heading text-base font-bold text-fos-ink";
const hintClass = "mt-1 text-sm leading-6 text-fos-ink/65";
const inputClass =
  "mt-2 h-12 w-full rounded-lg border-2 border-fos-ink/25 bg-white px-4 text-base text-fos-ink outline-none transition focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/25";
const errorClass = "mt-2 text-sm font-semibold text-fos-red";
const optionClass =
  "flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-base text-fos-ink no-underline transition-colors hover:bg-fos-cream focus-visible:bg-fos-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fos-primary/40";
const optional = <span className="font-sans text-sm font-normal text-fos-ink/65">(optional)</span>;
const askTips = [
  "Say what you're deciding, like which major to choose or which class to take first.",
  "Name the class, major or year you mean.",
  "Say what you've already looked at, so the answer starts where you are.",
] as const;
const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export function MinimalAskForm({ majors, initialMajorId, initialQuestion = "", reviewMode = false }: MinimalAskFormProps) {
  const options = useMemo(() => [{ id: "general", name: "General / Not sure", affiliation: "All Clemson colleges", summary: "Start here if you are unsure which student perspective fits best." }, ...majors], [majors]);
  const initialId = options.some((option) => option.id === initialMajorId) ? initialMajorId! : "general";
  const [majorId, setMajorId] = useState(initialId);
  const [search, setSearch] = useState("");
  const [question, setQuestion] = useState(initialQuestion);
  const [replyEmail, setReplyEmail] = useState("");
  const [name, setName] = useState("");
  const [context, setContext] = useState("");
  const [errors, setErrors] = useState<{ question?: string; replyEmail?: string }>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [message, setMessage] = useState("");
  const isHydrated = useSyncExternalStore(subscribeToHydration, getHydratedSnapshot, getServerHydrationSnapshot);
  const submissionRef = useRef<{ fingerprint: string; requestId: string } | null>(null);
  const sendingRef = useRef(false);
  const questionRef = useRef<HTMLTextAreaElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const majorPickerRef = useRef<HTMLDetailsElement>(null);
  const majorPickerSummaryRef = useRef<HTMLElement>(null);

  const selected = options.find((option) => option.id === majorId) ?? options[0];
  const normalizedSearch = search.trim().toLowerCase();
  const filtered = options.filter((option) => `${option.name} ${option.affiliation}`.toLowerCase().includes(normalizedSearch));
  const showPresentationFeedback =
    normalizedSearch.length === 0
    || ["presentation", "feedback", "review"].some((term) => term.includes(normalizedSearch) || normalizedSearch.includes(term));
  const selectedName = reviewMode ? "Presentation Feedback" : selected.name;
  const selectedAffiliation = reviewMode ? "Review this presentation" : selected.affiliation;

  function selectMajor(id: string) {
    setMajorId(id);
    setSearch("");
    if (majorPickerRef.current) majorPickerRef.current.open = false;
    majorPickerSummaryRef.current?.focus();
  }


  function validate() {
    const next: { question?: string; replyEmail?: string } = {};
    if (!question.trim()) next.question = "Write the question you want a Clemson student to answer.";
    if (!replyEmail.trim()) next.replyEmail = "Enter the email where you want the reply.";
    else if (!emailPattern.test(replyEmail.trim())) next.replyEmail = "Enter a valid email address.";
    setErrors(next);
    if (next.question) questionRef.current?.focus();
    else if (next.replyEmail) emailRef.current?.focus();
    return Object.keys(next).length === 0;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current || !validate()) return;
    sendingRef.current = true;
    setState("sending");
    setMessage("");
    const fingerprint = JSON.stringify([selected.id, question.trim(), replyEmail.trim(), name.trim(), context.trim()]);
    if (submissionRef.current?.fingerprint !== fingerprint) submissionRef.current = { fingerprint, requestId: createAskRequestId() };
    const requestId = submissionRef.current.requestId;
    try {
      const response = await fetch(contactEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "mentor",
          campusCode: "clemson",
          schoolName: "Clemson University",
          schoolLabel: "Clemson",
          answerAreaId: selected.id,
          answerAreaLabel: selected.name,
          majorId: selected.id === "general" ? "" : selected.id,
          track: selected.name,
          requestId,
          question: question.trim(),
          replyEmail: replyEmail.trim(),
          name: name.trim(),
          context: context.trim(),
          course: context.trim(),
          tried: context.trim(),
          sourcePath: window.location.pathname + window.location.search,
          website: "",
        }),
      });
      const value: unknown = await response.json().catch(() => null);
      if (response.ok && isContactSuccess(value)) {
        setState("sent");
        setMessage(`A Clemson student will reply to ${replyEmail.trim()}. Your request number is ${requestId}.`);
        return;
      }
      const recovery = contactFailureRecovery(value, "Please keep your text and try again later.");
      setState("failed");
      setMessage(recovery.message);
    } catch {
      setState("failed");
      setMessage("Delivery could not be confirmed. Please check with FOS before sending this question again.");
    } finally {
      sendingRef.current = false;
    }
  }

  const picker = (
    <div>
      <p id="ask-major-label" className={labelClass}>{reviewMode ? "What is this about?" : "Which major is it about?"}</p>
      {reviewMode ? null : <p id="ask-major-hint" className={hintClass}>Pick General / Not sure if it isn&apos;t about one major.</p>}
      <details ref={majorPickerRef} className="group mt-2">
        <summary
          ref={majorPickerSummaryRef}
          aria-labelledby="ask-major-label ask-major-selected"
          className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-lg border-2 border-fos-ink/25 bg-white px-4 py-2.5 outline-none transition hover:border-fos-ink/45 focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/25 group-open:rounded-b-none group-open:border-fos-ink/45"
        >
          <span id="ask-major-selected">
            <span className="block text-base font-semibold text-fos-ink">{selectedName}</span>
            <span className="block text-sm text-fos-ink/65">{selectedAffiliation}</span>
          </span>
          <ChevronDown className="size-4 shrink-0 text-fos-ink/60 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
        </summary>
        <div className="rounded-b-lg border-2 border-t-0 border-fos-ink/45 bg-white">
          <label className="relative block border-b border-fos-ink/15 p-3">
            <span className="sr-only">Search Clemson Ask destinations</span>
            <Search className="pointer-events-none absolute left-6 top-1/2 size-4 -translate-y-1/2 text-fos-ink/50" aria-hidden="true" />
            <input name="majorSearch" type="search" value={search} onChange={(event) => setSearch(event.target.value)} className={cn(inputClass, "mt-0 pl-10")} placeholder="Search majors…" autoComplete="off" />
          </label>
          <ul className="m-0 max-h-80 list-none overflow-y-auto p-0">
            {filtered.map((option) => (
              <li key={option.id} className="border-b border-fos-ink/10 last:border-b-0">
                {reviewMode ? (
                  <Link
                    data-ask-destination={option.id}
                    href={option.id === "general" ? "/ask?school=clemson" : `/ask?school=clemson&major=${option.id}`}
                    scroll={false}
                    onClick={() => setSearch("")}
                    className={optionClass}
                  >
                    <span>{option.name}</span>
                  </Link>
                ) : (
                  <button key={option.id} data-ask-destination={option.id} type="button" onClick={() => selectMajor(option.id)} aria-pressed={option.id === majorId} className={cn(optionClass, option.id === majorId && "font-semibold text-fos-primary")}>
                    <span>{option.name}</span>
                    {option.id === majorId ? <Check className="size-4 shrink-0" aria-hidden="true" /> : null}
                  </button>
                )}
              </li>
            ))}
            {showPresentationFeedback ? (
              <li className="border-t border-fos-ink/15">
                <Link
                  data-ask-destination="review"
                  href="/ask?school=clemson&mode=review"
                  scroll={false}
                  onClick={() => setSearch("")}
                  aria-current={reviewMode ? "page" : undefined}
                  className={cn(optionClass, reviewMode && "font-semibold text-fos-primary")}
                >
                  <span>
                    <span className="block font-semibold">Presentation Feedback</span>
                    <span className="block text-sm text-fos-ink/65">Rate a Future of STEM presentation</span>
                  </span>
                  {reviewMode ? <Check className="size-4 shrink-0" aria-hidden="true" /> : null}
                </Link>
              </li>
            ) : null}
          </ul>
          {filtered.length === 0 && !showPresentationFeedback ? <p className="m-0 px-4 py-5 text-sm text-fos-ink/75">No majors match that search.</p> : null}
        </div>
      </details>
    </div>
  );

  if (reviewMode) {
    return (
      <div className="grid max-w-2xl gap-6">
        {picker}
        <PresentationFeedbackForm />
      </div>
    );
  }

  return (
    <div className="grid gap-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-20">
      <form onSubmit={submit} noValidate data-hydrated={isHydrated ? "true" : "false"} className="border-t-2 border-fos-ink pt-8">
        <fieldset disabled={!isHydrated} className="contents">
          <div className="grid gap-7">
            <div>
              <label htmlFor="ask-question" className={labelClass}>Your question</label>
              <p id="ask-question-help" className={hintClass}>Include the details a student would need to give a useful answer.</p>
              <textarea ref={questionRef} id="ask-question" name="question" autoComplete="off" rows={6} value={question} onChange={(event) => { setQuestion(event.target.value); setErrors((current) => ({ ...current, question: undefined })); }} aria-invalid={Boolean(errors.question)} aria-describedby={errors.question ? "ask-question-help ask-question-error" : "ask-question-help"} className={cn(inputClass, "h-auto min-h-40 resize-y py-3 leading-7", errors.question && "border-fos-red")} maxLength={4000} required />
              {errors.question ? <p id="ask-question-error" className={errorClass}>{errors.question}</p> : null}
            </div>

            {picker}

            <div>
              <label htmlFor="ask-email" className={labelClass}>Reply email</label>
              <p id="ask-email-help" className={hintClass}>Your question and reply address are shared with FOS and the assigned student responder. Replies go to this address.</p>
              <input ref={emailRef} id="ask-email" name="replyEmail" type="email" inputMode="email" autoComplete="email" spellCheck={false} value={replyEmail} onChange={(event) => { setReplyEmail(event.target.value); setErrors((current) => ({ ...current, replyEmail: undefined })); }} aria-invalid={Boolean(errors.replyEmail)} aria-describedby={errors.replyEmail ? "ask-email-help ask-email-error" : "ask-email-help"} className={cn(inputClass, errors.replyEmail && "border-fos-red")} required />
              {errors.replyEmail ? <p id="ask-email-error" className={errorClass}>{errors.replyEmail}</p> : null}
            </div>

            <div className="grid gap-7 sm:grid-cols-2 sm:gap-6">
              <div>
                <label htmlFor="ask-name" className={labelClass}>Your name {optional}</label>
                <input id="ask-name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={inputClass} maxLength={120} />
              </div>
              <div>
                <label htmlFor="ask-context" className={labelClass}>Class or context {optional}</label>
                <input id="ask-context" name="context" autoComplete="off" value={context} onChange={(event) => setContext(event.target.value)} aria-describedby="ask-context-hint" className={inputClass} maxLength={1000} />
                <p id="ask-context-hint" className={hintClass}>For example, ME 2010.</p>
              </div>
            </div>
          </div>

          <button type="submit" disabled={!isHydrated || state === "sending"} className="mt-9 inline-flex h-12 items-center justify-center border-2 border-fos-ink bg-fos-ink px-6 font-mono text-[0.75rem] font-bold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_#83d7cf] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#83d7cf] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0">
            {state === "sending" ? "Sending…" : "Send question"}
          </button>
          <div className="mt-6 min-h-12" role="status" aria-live="polite">
            {message ? (
              <div className={cn("max-w-xl border-l-4 pl-4", state === "sent" ? "border-fos-primary" : "border-fos-red")}>
                {state === "sent" ? <p className="m-0 font-heading text-xl font-bold">Question sent</p> : null}
                <p className={cn("m-0 text-base leading-7 text-fos-ink", state === "sent" && "mt-1 text-fos-ink/80")}>{message}</p>
              </div>
            ) : null}
          </div>
        </fieldset>
      </form>

      <aside aria-labelledby="ask-tips-heading" className="lg:pt-8">
        <h2 id="ask-tips-heading" className="text-2xl font-extrabold md:text-3xl">Getting a useful answer</h2>
        <ul className="mt-5 list-none border-t-2 border-fos-ink p-0">
          {askTips.map((tip) => (
            <li key={tip} className="border-b border-fos-ink/20 py-4 text-base leading-7 text-fos-ink/80">{tip}</li>
          ))}
        </ul>
        <h2 className="mt-12 text-2xl font-extrabold md:text-3xl">Who replies</h2>
        <p className="mt-4 text-base leading-7 text-fos-ink/80">
          A Clemson student in Future of STEM reads your question and replies by email.
        </p>
        <p className="mt-4 text-base leading-7 text-fos-ink/80">
          Saw one of our presentations?{" "}
          <Link href="/ask?school=clemson&mode=review" scroll={false} className="font-semibold text-fos-primary underline underline-offset-4 hover:text-fos-ink">
            Tell us how it went
          </Link>
          .
        </p>
      </aside>
    </div>
  );
}

function isContactSuccess(value: unknown): value is Extract<ContactResponse, { ok: true }> & { mode: "sent" } {
  return Boolean(
    value
      && typeof value === "object"
      && "ok" in value
      && "mode" in value
      && value.ok === true
      && value.mode === "sent",
  );
}
