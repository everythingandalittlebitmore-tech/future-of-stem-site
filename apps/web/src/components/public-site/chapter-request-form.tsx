"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { CHAPTER_REQUEST_RECIPIENTS, mailtoRecipients } from "@/lib/public-site/chapters";
import { contactFailureRecovery } from "@/lib/public-site/contact";
import { contactEndpoint } from "@/lib/public-site/email";
import { cn } from "@/lib/utils";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = "name" | "replyEmail" | "school" | "message";
type FieldErrors = Partial<Record<Field, string>>;

const labelClass = "block font-heading text-base font-bold text-fos-ink";
const hintClass = "mt-1 text-sm leading-6 text-fos-ink/65";
const inputClass =
  "mt-2 h-12 w-full rounded-lg border-2 border-fos-ink/25 bg-white px-4 text-base text-fos-ink outline-none transition focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/25";
const errorClass = "mt-2 text-sm font-semibold text-fos-red";
const optional = <span className="font-sans text-sm font-normal text-fos-ink/65">(optional)</span>;

const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export function ChapterRequestForm() {
  const [name, setName] = useState("");
  const [replyEmail, setReplyEmail] = useState("");
  const [school, setSchool] = useState("");
  const [message, setMessage] = useState("");
  const [others, setOthers] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [copied, setCopied] = useState(false);
  const [sendState, setSendState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [sendMessage, setSendMessage] = useState("");
  const [sentTo, setSentTo] = useState("");
  const isHydrated = useSyncExternalStore(subscribeToHydration, getHydratedSnapshot, getServerHydrationSnapshot);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const schoolRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const recipients = CHAPTER_REQUEST_RECIPIENTS;
  const subject = `Chapter request${school.trim() ? ` - ${school.trim()}` : ""}`;
  const body = [
    "Hello Future of STEM team,",
    "",
    "I'd like to start a Future of STEM chapter at my college.",
    "",
    `College: ${school.trim() || "[your college]"}`,
    `My name: ${name.trim() || "[your name]"}`,
    `Reply email: ${replyEmail.trim() || "[your email]"}`,
    "",
    "Why I want a chapter:",
    message.trim() || "[why you want a chapter]",
    "",
    "Other students who are interested:",
    others.trim() || "[none yet]",
  ].join("\n");
  const mailtoHref = `mailto:${mailtoRecipients(recipients)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  function clearError(field: Field) {
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function validate() {
    const next: FieldErrors = {};
    if (!name.trim()) next.name = "Enter your name.";
    if (!replyEmail.trim()) next.replyEmail = "Enter the email we should reply to.";
    else if (!emailPattern.test(replyEmail.trim())) next.replyEmail = "Enter an email address like name@college.edu.";
    if (!school.trim()) next.school = "Enter your college or university.";
    if (!message.trim()) next.message = "Tell us why you want a chapter.";
    setErrors(next);
    const first = (["name", "replyEmail", "school", "message"] as const).find((field) => next[field]);
    const focusTargets = { name: nameRef, replyEmail: emailRef, school: schoolRef, message: messageRef };
    if (first) focusTargets[first].current?.focus();
    return !first;
  }

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(`To: ${recipients.join(", ")}\nSubject: ${subject}\n\n${body}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function showStatus() {
    window.setTimeout(() => statusRef.current?.focus(), 60);
  }

  async function sendRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendState === "sending" || !validate()) return;
    setSendState("sending");
    setSendMessage("");
    const fallback = `Use "Open in your email app" or "Copy the request" below and send it to ${recipients.join(", ")}.`;

    const response = await fetch(contactEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "school_request",
        schoolName: school.trim(),
        name: name.trim(),
        replyEmail: replyEmail.trim(),
        question: message.trim(),
        schoolRequestNote: [
          `Why I want a chapter:\n${message.trim()}`,
          `Other students who are interested:\n${others.trim() || "[none yet]"}`,
        ].join("\n\n"),
        sourcePath: window.location.pathname,
        website,
      }),
    }).catch(() => null);

    if (!response) {
      setSendState("failed");
      setSendMessage(`We couldn't reach the sending service, so your request wasn't sent. ${fallback}`);
      showStatus();
      return;
    }

    const result = await response.json().catch(() => ({}));
    if (response.ok && result.ok) {
      setSentTo(replyEmail.trim());
      setSendState("sent");
      showStatus();
      return;
    }

    const recovery = contactFailureRecovery(result, fallback);
    setSendState("failed");
    setSendMessage(recovery.message);
    showStatus();
  }

  if (sendState === "sent") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="border-t-2 border-fos-ink pt-8 outline-none">
        <h2 className="font-heading text-3xl font-extrabold leading-tight md:text-4xl">Chapter request sent</h2>
        <h3 className="mt-8 font-heading text-xl font-bold">What happens next</h3>
        <p className="mt-2 max-w-xl text-base leading-7 text-fos-ink/80">
          We&apos;ll reply to {sentTo} to talk it through.
        </p>
      </div>
    );
  }

  return (
    <form id="chapter-request-form" onSubmit={sendRequest} noValidate data-hydrated={isHydrated ? "true" : "false"} aria-labelledby="chapter-form-heading" className="border-t-2 border-fos-ink pt-8">
      <fieldset disabled={!isHydrated} className="contents">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(event) => setWebsite(event.target.value)} className="hidden" />

        <h2 id="chapter-form-heading" className="font-heading text-3xl font-extrabold leading-tight md:text-4xl">Tell us about your school.</h2>

        <div className="mt-8 grid gap-7">
          <div className="grid gap-7 sm:grid-cols-2 sm:gap-6">
            <div>
              <label htmlFor="chapter-name" className={labelClass}>Your name</label>
              <input
                ref={nameRef}
                id="chapter-name"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(event) => { setName(event.target.value); clearError("name"); }}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "chapter-name-error" : undefined}
                className={cn(inputClass, errors.name && "border-fos-red")}
              />
              {errors.name ? <p id="chapter-name-error" className={errorClass}>{errors.name}</p> : null}
            </div>
            <div>
              <label htmlFor="chapter-email" className={labelClass}>College email</label>
              <input
                ref={emailRef}
                id="chapter-email"
                name="replyEmail"
                type="email"
                inputMode="email"
                autoComplete="email"
                spellCheck={false}
                value={replyEmail}
                onChange={(event) => { setReplyEmail(event.target.value); clearError("replyEmail"); }}
                aria-invalid={errors.replyEmail ? true : undefined}
                aria-describedby={errors.replyEmail ? "chapter-email-error" : undefined}
                className={cn(inputClass, errors.replyEmail && "border-fos-red")}
              />
              {errors.replyEmail ? <p id="chapter-email-error" className={errorClass}>{errors.replyEmail}</p> : null}
            </div>
          </div>

          <div>
            <label htmlFor="chapter-school" className={labelClass}>College or university</label>
            <input
              ref={schoolRef}
              id="chapter-school"
              name="school"
              autoComplete="organization"
              value={school}
              onChange={(event) => { setSchool(event.target.value); clearError("school"); }}
              aria-invalid={errors.school ? true : undefined}
              aria-describedby={errors.school ? "chapter-school-error" : undefined}
              className={cn(inputClass, errors.school && "border-fos-red")}
            />
            {errors.school ? <p id="chapter-school-error" className={errorClass}>{errors.school}</p> : null}
          </div>

          <div>
            <label htmlFor="chapter-message" className={labelClass}>Why do you want a chapter?</label>
            <p id="chapter-message-hint" className={hintClass}>A few sentences is plenty. Tell us about your school and what you hope to do.</p>
            <textarea
              ref={messageRef}
              id="chapter-message"
              name="message"
              rows={4}
              value={message}
              onChange={(event) => { setMessage(event.target.value); clearError("message"); }}
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={cn("chapter-message-hint", errors.message && "chapter-message-error")}
              className={cn(inputClass, "h-auto min-h-28 resize-y py-3", errors.message && "border-fos-red")}
            />
            {errors.message ? <p id="chapter-message-error" className={errorClass}>{errors.message}</p> : null}
          </div>

          <div>
            <label htmlFor="chapter-others" className={labelClass}>Other students who are interested {optional}</label>
            <p id="chapter-others-hint" className={hintClass}>Names or emails of anyone who wants to help start it.</p>
            <input id="chapter-others" name="others" value={others} onChange={(event) => setOthers(event.target.value)} aria-describedby="chapter-others-hint" className={inputClass} />
          </div>
        </div>

        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <button
            type="submit"
            disabled={!isHydrated || sendState === "sending"}
            className="inline-flex h-12 items-center justify-center border-2 border-fos-ink bg-fos-ink px-6 font-mono text-[0.75rem] font-bold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_#83d7cf] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#83d7cf] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
          >
            {sendState === "sending" ? "Sending…" : "Send chapter request"}
          </button>
          <a href={mailtoHref} className="inline-flex min-h-11 items-center font-semibold text-fos-primary underline underline-offset-4 hover:text-fos-ink">
            Open in your email app
          </a>
          <button type="button" onClick={copyRequest} className="inline-flex min-h-11 items-center font-semibold text-fos-primary underline underline-offset-4 hover:text-fos-ink">
            {copied ? "Copied" : "Copy the request"}
          </button>
        </div>

        <div ref={statusRef} tabIndex={-1} role={sendMessage ? "alert" : undefined} aria-live="assertive" className="outline-none">
          {sendState === "failed" && sendMessage ? (
            <p className="mt-6 max-w-xl border-l-4 border-fos-red pl-4 text-base leading-7 text-fos-ink">{sendMessage}</p>
          ) : null}
        </div>
      </fieldset>
    </form>
  );
}
