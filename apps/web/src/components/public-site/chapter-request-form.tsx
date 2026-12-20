"use client";

import { useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { publicStatusCopy } from "@/content/public-copy";
import { contactFailureRecovery } from "@/lib/public-site/contact";
import { buildMailtoHref, contactEndpoint, isFosInboxConfigured } from "@/lib/public-site/email";
import { cn } from "@/lib/utils";

const supportOptions = [
  "Interested students",
  "Faculty or staff advisor",
  "Existing STEM club",
  "School resources list",
  "Mentor volunteers",
  "Nothing yet",
] as const;

const roles = ["Student", "Mentor", "Teacher", "Club leader", "Parent", "Other"] as const;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type FieldErrors = { school?: string; replyEmail?: string; message?: string };
const labelClass = "grid gap-1.5 font-mono text-[0.7rem] font-bold uppercase tracking-[0.1em] text-fos-ink";
const inputClass = "h-12 rounded-xl border-fos-ink/20 bg-white px-4 font-sans text-base normal-case tracking-normal shadow-none focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/20";
const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export function ChapterRequestForm() {
  const [school, setSchool] = useState("");
  const [name, setName] = useState("");
  const [replyEmail, setReplyEmail] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [support, setSupport] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sendState, setSendState] = useState<"idle" | "sending" | "sent" | "needs_setup" | "failed">("idle");
  const [sendMessage, setSendMessage] = useState("");
  const isHydrated = useSyncExternalStore(subscribeToHydration, getHydratedSnapshot, getServerHydrationSnapshot);
  const inboxConfigured = isFosInboxConfigured();
  const fallbackInstruction = inboxConfigured
    ? 'Use "Open email draft" below to send it from your own email app.'
    : 'Use "Copy request text" below and send it through your preferred contact method.';
  const schoolRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);


  const subject = useMemo(
    () => `[Future of STEM] Chapter request${school.trim() ? ` - ${school.trim()}` : ""}`,
    [school],
  );
  const body = useMemo(
    () => [
      "Future of STEM chapter request",
      "",
      `School: ${school || "[school name]"}`,
      `Reply email: ${replyEmail || "[reply email]"}`,
      `Name: ${name || "[not provided]"}`,
      `Role: ${role || "[not provided]"}`,
      `Existing support: ${support.length ? support.join(", ") : "[not provided]"}`,
      "",
      "Why I want to build a chapter:",
      message || "[message]",
    ].join("\n"),
    [message, name, replyEmail, role, school, support],
  );

  function toggleSupport(option: string) {
    setSupport((current) => current.includes(option) ? current.filter((item) => item !== option) : [...current, option]);
  }

  function clearFieldError(field: keyof FieldErrors) {
    setErrors((current) => current[field] ? { ...current, [field]: undefined } : current);
  }

  function validate() {
    const nextErrors: FieldErrors = {};
    if (!school.trim()) nextErrors.school = "Tell us which school this is for.";
    if (!message.trim()) nextErrors.message = "Tell us why you want a chapter.";
    if (!replyEmail.trim()) nextErrors.replyEmail = "Add the email we should reply to.";
    else if (!emailPattern.test(replyEmail.trim())) nextErrors.replyEmail = "Enter a valid email address.";
    setErrors(nextErrors);
    if (nextErrors.school) schoolRef.current?.focus();
    else if (nextErrors.message) messageRef.current?.focus();
    else if (nextErrors.replyEmail) emailRef.current?.focus();
    return Object.keys(nextErrors).length === 0;
  }

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${body}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function scrollToStatus() {
    window.setTimeout(() => statusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
  }

  async function sendRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendState === "sending" || !validate()) return;
    setSendState("sending");
    setSendMessage("");

    const response = await fetch(contactEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "school_request",
        schoolName: school.trim(),
        name: name.trim(),
        replyEmail: replyEmail.trim(),
        schoolRequestNote: body,
        question: message.trim(),
        sourcePath: typeof window === "undefined" ? "/chapters/new" : window.location.pathname,
        website,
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
      setSchool("");
      setName("");
      setReplyEmail("");
      setRole("");
      setMessage("");
      setSupport([]);
      scrollToStatus();
      return;
    }

    const recovery = contactFailureRecovery(result, fallbackInstruction);
    setSendState(recovery.state);
    setSendMessage(recovery.message);
    scrollToStatus();
  }

  return (
    <form id="chapter-request-form" onSubmit={sendRequest} noValidate data-hydrated={isHydrated ? "true" : "false"} className="rounded-[2rem] border border-fos-ink/12 bg-white p-5 shadow-[0_30px_90px_-60px_rgba(18,35,31,0.6)] sm:p-8">
      <fieldset disabled={!isHydrated} className="contents">
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(event) => setWebsite(event.target.value)} className="hidden" />

      <div className="fos-eyebrow flex items-center gap-2 text-fos-primary">
        <Mail className="h-4 w-4" aria-hidden="true" />
        Chapter request
      </div>
      <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-fos-ink">Chapter request</h2>

      <div className="mt-6 grid gap-5">
        <div className="grid gap-1.5">
          <label htmlFor="chapter-school" className={labelClass}>School</label>
          <Input ref={schoolRef} id="chapter-school" name="school" autoComplete="organization" value={school} onChange={(event) => { setSchool(event.target.value); clearFieldError("school"); }} aria-invalid={errors.school ? true : undefined} aria-describedby={errors.school ? "chapter-school-error" : undefined} placeholder="School name" className={cn(inputClass, errors.school && "border-fos-red")} />
          {errors.school ? <p id="chapter-school-error" role="alert" className="text-xs font-semibold text-fos-red">{errors.school}</p> : null}
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="chapter-message" className={labelClass}>Why do you want a chapter?</label>
          <Textarea ref={messageRef} id="chapter-message" name="message" value={message} onChange={(event) => { setMessage(event.target.value); clearFieldError("message"); }} aria-invalid={errors.message ? true : undefined} aria-describedby={errors.message ? "chapter-message-error" : undefined} placeholder="Tell us what students at your school need and what you hope to build." className={cn("min-h-32 resize-y rounded-xl border-fos-ink/20 bg-white px-4 py-3 font-sans text-base normal-case tracking-normal shadow-none focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/20", errors.message && "border-fos-red")} />
          {errors.message ? <p id="chapter-message-error" role="alert" className="text-xs font-semibold text-fos-red">{errors.message}</p> : null}
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="chapter-email" className={labelClass}>Reply email</label>
          <Input ref={emailRef} id="chapter-email" name="replyEmail" autoComplete="email" inputMode="email" spellCheck={false} value={replyEmail} onChange={(event) => { setReplyEmail(event.target.value); clearFieldError("replyEmail"); }} aria-invalid={errors.replyEmail ? true : undefined} aria-describedby={errors.replyEmail ? "chapter-email-error" : "chapter-email-note"} placeholder="you@example.com" type="email" className={cn(inputClass, errors.replyEmail && "border-fos-red")} />
          <p id="chapter-email-note" className="text-xs leading-5 text-fos-ink/65">Used only to reply about this chapter request.</p>
          {errors.replyEmail ? <p id="chapter-email-error" role="alert" className="text-xs font-semibold text-fos-red">{errors.replyEmail}</p> : null}
        </div>
      </div>

      <details className="group mt-6 border-t border-fos-ink/12 pt-2">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-2 font-semibold marker:content-none">
          Add context <span className="text-sm font-normal text-fos-ink/75">Optional</span>
        </summary>
        <div className="grid gap-5 pb-3 pt-3 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <label htmlFor="chapter-name" className={labelClass}>Name</label>
            <Input id="chapter-name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className={inputClass} />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="chapter-role" className={labelClass}>Role</label>
            <select id="chapter-role" name="role" value={role} onChange={(event) => setRole(event.target.value)} className="h-12 rounded-xl border border-fos-ink/20 bg-white px-4 text-base outline-none focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/20">
              <option value="">Select a role</option>
              {roles.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <fieldset className="sm:col-span-2">
            <legend className={labelClass}>Existing students, advisor, club, or other support</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {supportOptions.map((option) => {
                const active = support.includes(option);
                return (
                  <button key={option} type="button" onClick={() => toggleSupport(option)} aria-pressed={active} className={cn("flex min-h-11 items-center gap-2 rounded-xl border px-3 text-left text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary", active ? "border-fos-primary bg-fos-mint text-fos-ink" : "border-fos-ink/20 bg-white text-fos-ink/70 hover:border-fos-primary/50")}>
                    <CheckCircle2 className={cn("h-4 w-4", active ? "text-fos-primary" : "text-fos-ink/25")} aria-hidden="true" />{option}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      </details>

      <div className="mt-6 grid gap-3">
        <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-fos-ink px-5 font-mono text-[0.74rem] font-bold uppercase tracking-[0.08em] text-white transition hover:bg-fos-primary disabled:cursor-not-allowed" disabled={!isHydrated || sendState === "sending"}>
          <Send className="h-4 w-4" aria-hidden="true" />{sendState === "sending" ? publicStatusCopy.sending : "Send chapter request"}
        </button>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
          {inboxConfigured ? <a href={buildMailtoHref(subject, body)} className="inline-flex min-h-11 items-center text-fos-primary underline underline-offset-4 hover:text-fos-ink">Open email draft</a> : null}
          <button type="button" onClick={copyRequest} className="inline-flex min-h-11 items-center text-fos-primary underline underline-offset-4 hover:text-fos-ink">{copied ? "Copied" : "Copy request text"}</button>
        </div>
      </div>

      <div ref={statusRef} role={sendState === "sent" ? "status" : sendMessage ? "alert" : undefined} aria-live={sendState === "sent" ? "polite" : "assertive"} aria-atomic="true">
        {sendState === "sent" ? (
          <div className="mt-4 rounded-xl border border-fos-primary bg-fos-mint/60 p-4">
            <p className="flex items-center gap-2 font-heading text-lg font-extrabold"><CheckCircle2 className="h-5 w-5 text-fos-primary" aria-hidden="true" />Chapter request sent.</p>
            <p className="mt-2 text-sm leading-6 text-fos-ink/80">The Future of STEM inbox received your request. Any follow-up will use the reply email you provided.</p>
          </div>
        ) : sendMessage ? <div className="mt-4 rounded-xl border border-fos-ink/20 bg-fos-cream p-3 text-sm font-medium text-fos-ink/80">{sendMessage}</div> : null}
      </div>
      </fieldset>
    </form>
  );
}
