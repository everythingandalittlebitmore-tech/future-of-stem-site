"use client";

import Link from "next/link";
import { type FormEvent, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Check, CheckCircle2, ChevronDown, MessageSquare, Search, Send } from "lucide-react";
import { PresentationFeedbackForm } from "@/components/public-site/presentation-feedback-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
const fieldClass = "h-12 rounded-xl border-fos-ink/20 bg-white px-4 text-base shadow-none focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/20";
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
  const selectedSummary = reviewMode
    ? "Rate the presentation and optionally share a comment or email for follow-up."
    : selected.summary;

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
        setMessage(`Your question was accepted for email delivery. Save request ${requestId}.`);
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

  return (
    <div className={cn("grid lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-14", reviewMode ? "gap-5" : "gap-8")}>
      <aside className="lg:pt-2">
        <div className={cn(reviewMode && "hidden lg:block")}>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-fos-primary">
            {reviewMode ? "Where should this go?" : "Who should answer?"}
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-fos-ink">
            {reviewMode ? "Choose a destination." : "Choose a student perspective."}
          </h2>
        </div>

        <details
          ref={majorPickerRef}
          className={cn(
            "group rounded-2xl border border-fos-ink/15 bg-white shadow-[0_18px_50px_-38px_rgba(18,35,31,0.55)]",
            reviewMode ? "mt-0 lg:mt-4" : "mt-7",
          )}
        >
          <summary ref={majorPickerSummaryRef} className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary/35">
            <span><span className="block text-sm font-semibold text-fos-ink">{selectedName}</span><span className="mt-1 block text-xs text-fos-ink/70">{selectedAffiliation}</span></span>
            <ChevronDown className="size-4 text-fos-ink/50 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="border-t border-fos-ink/10 p-4">
            <label className="relative block">
              <span className="sr-only">Search Clemson Ask destinations</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fos-ink/45" aria-hidden="true" />
              <Input name="majorSearch" value={search} onChange={(event) => setSearch(event.target.value)} className={cn(fieldClass, "pl-10")} placeholder="Search majors\u2026" autoComplete="off" />
            </label>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {filtered.map((option) => reviewMode ? (
                <Link
                  key={option.id}
                  data-ask-destination={option.id}
                  href={option.id === "general" ? "/ask?school=clemson" : `/ask?school=clemson&major=${option.id}`}
                  scroll={false}
                  onClick={() => setSearch("")}
                  className="flex min-h-12 items-center justify-between rounded-xl border border-fos-ink/10 px-3.5 py-2.5 text-left text-sm text-fos-ink no-underline transition-colors hover:border-fos-ink/25 hover:bg-fos-cream/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary/35"
                >
                  <span>{option.name}</span>
                </Link>
              ) : (
                <button key={option.id} data-ask-destination={option.id} type="button" onClick={() => selectMajor(option.id)} className={cn("flex min-h-12 items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary/35", option.id === majorId ? "border-fos-primary bg-fos-primary/10 text-fos-ink" : "border-fos-ink/10 hover:border-fos-ink/25 hover:bg-fos-cream/60")}>
                  <span>{option.name}</span>{option.id === majorId ? <Check className="size-4 shrink-0 text-fos-primary" aria-hidden="true" /> : null}
                </button>
              ))}
              {showPresentationFeedback ? (
                <Link
                  data-ask-destination="review"
                  href="/ask?school=clemson&mode=review"
                  scroll={false}
                  onClick={() => setSearch("")}
                  aria-current={reviewMode ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold text-fos-ink no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary/35",
                    reviewMode
                      ? "border-fos-primary bg-fos-primary/10"
                      : "border-fos-gold/55 bg-fos-gold/10 hover:border-fos-gold hover:bg-fos-gold/20",
                  )}
                >
                  <span><span className="block">Presentation Feedback</span><span className="mt-0.5 block text-xs font-normal text-fos-ink/70">Rate a Future of STEM presentation</span></span>
                  {reviewMode ? <Check className="size-4 shrink-0 text-fos-primary" aria-hidden="true" /> : <MessageSquare className="size-4 shrink-0 text-fos-primary" aria-hidden="true" />}
                </Link>
              ) : null}
            </div>
            {filtered.length === 0 && !showPresentationFeedback ? <p className="py-5 text-center text-sm text-fos-ink/75">No majors match that search.</p> : null}
          </div>
        </details>

        <div className={cn("mt-5 rounded-2xl bg-fos-ink p-5 text-white", reviewMode && "hidden lg:block")}>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">
            {reviewMode ? "Selected destination" : "Selected perspective"}
          </p>
          <p className="mt-3 text-lg font-semibold">{selectedName}</p>
          <p className="mt-2 text-sm leading-6 text-white/70">{selectedSummary}</p>
        </div>
      </aside>

      {reviewMode ? <PresentationFeedbackForm /> : <form onSubmit={submit} noValidate data-hydrated={isHydrated ? "true" : "false"} className="rounded-[1.75rem] border border-fos-ink/12 bg-white p-5 shadow-[0_30px_90px_-55px_rgba(18,35,31,0.55)] sm:p-8">
        <fieldset disabled={!isHydrated} className="contents">
        <div>
          <label htmlFor="ask-question" className="text-sm font-semibold text-fos-ink">Your question</label>
          <p id="ask-question-help" className="mt-1 text-sm text-fos-ink/70">Include the details a student would need to give a useful answer.</p>
          <Textarea ref={questionRef} id="ask-question" name="question" autoComplete="off" value={question} onChange={(event) => { setQuestion(event.target.value); setErrors((current) => ({ ...current, question: undefined })); }} aria-invalid={Boolean(errors.question)} aria-describedby={errors.question ? "ask-question-error" : "ask-question-help"} className="mt-3 min-h-44 resize-y rounded-2xl border-fos-ink/20 bg-fos-cream/30 p-4 text-base leading-7 focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/20" placeholder="Start typing your question\u2026" maxLength={4000} required />
          {errors.question ? <p id="ask-question-error" className="mt-2 text-sm font-medium text-red-700">{errors.question}</p> : null}
        </div>

        <div className="mt-6">
          <label htmlFor="ask-email" className="text-sm font-semibold text-fos-ink">Reply email</label>
          <Input ref={emailRef} id="ask-email" name="replyEmail" type="email" inputMode="email" autoComplete="email" spellCheck={false} value={replyEmail} onChange={(event) => { setReplyEmail(event.target.value); setErrors((current) => ({ ...current, replyEmail: undefined })); }} aria-invalid={Boolean(errors.replyEmail)} aria-describedby={errors.replyEmail ? "ask-email-error" : "ask-email-help"} className={cn(fieldClass, "mt-2")} placeholder="you@example.com" required />
          <p id="ask-email-help" className="mt-2 text-xs leading-5 text-fos-ink/70">Your question and reply address are shared with FOS and the assigned student responder. Replies go to this address.</p>
          {errors.replyEmail ? <p id="ask-email-error" className="mt-2 text-sm font-medium text-red-700">{errors.replyEmail}</p> : null}
        </div>

        <details className="group mt-6 border-y border-fos-ink/10 py-1">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-2 text-sm font-semibold text-fos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary/35">
            Add context <span className="flex items-center gap-2 text-xs font-normal text-fos-ink/70">Optional <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" /></span>
          </summary>
          <div className="grid gap-5 pb-5 pt-3 sm:grid-cols-2">
            <div><label htmlFor="ask-name" className="text-sm font-medium text-fos-ink">Name</label><Input id="ask-name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={cn(fieldClass, "mt-2")} placeholder="Optional\u2026" maxLength={120} /></div>
            <div><label htmlFor="ask-context" className="text-sm font-medium text-fos-ink">Class or context</label><Input id="ask-context" name="context" autoComplete="off" value={context} onChange={(event) => setContext(event.target.value)} className={cn(fieldClass, "mt-2")} placeholder="Example: ME 2010\u2026" maxLength={1000} /></div>
          </div>
        </details>

        <button type="submit" disabled={!isHydrated || state === "sending"} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-fos-primary px-5 text-sm font-bold text-white shadow-[0_14px_30px_-16px_rgba(0,119,102,0.9)] transition hover:bg-fos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed">
          <Send className="size-4" aria-hidden="true" />{state === "sending" ? "Sending\u2026" : "Send Question"}
        </button>
        <div className="mt-4 min-h-12" role="status" aria-live="polite">
          {message ? <div className={cn("flex items-start gap-3 rounded-xl px-4 py-3 text-sm leading-6", state === "sent" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900")}>{state === "sent" ? <CheckCircle2 className="mt-1 size-4 shrink-0" aria-hidden="true" /> : null}<p>{message}</p></div> : null}
        </div>
        </fieldset>
      </form>}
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
