"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { chapters, getChapter, isChapterId, mailtoRecipients, type ChapterId } from "@/lib/public-site/chapters";
import { contactFailureRecovery } from "@/lib/public-site/contact";
import { contactEndpoint } from "@/lib/public-site/email";
import { cn } from "@/lib/utils";

const gradeOptions = ["9", "10", "11", "12"] as const;
const groupOptions = ["One class", "Several classes", "An assembly", "Not sure yet"] as const;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = "chapter" | "name" | "replyEmail" | "school";
type FieldErrors = Partial<Record<Field, string>>;

const labelClass = "block font-heading text-base font-bold text-fos-ink";
const hintClass = "mt-1 text-sm leading-6 text-fos-ink/65";
const inputClass =
  "mt-2 h-12 w-full rounded-lg border-2 border-fos-ink/25 bg-white px-4 text-base text-fos-ink outline-none transition focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/25";
const errorClass = "mt-2 text-sm font-semibold text-fos-red";

const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export function PresentationRequestForm({ initialChapter }: { initialChapter?: ChapterId }) {
  const [chapterId, setChapterId] = useState<string>(initialChapter ?? "");
  const [name, setName] = useState("");
  const [replyEmail, setReplyEmail] = useState("");
  const [school, setSchool] = useState("");
  const [grades, setGrades] = useState<string[]>([]);
  const [group, setGroup] = useState("");
  const [dates, setDates] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [copied, setCopied] = useState(false);
  const [sendState, setSendState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [sendMessage, setSendMessage] = useState("");
  const [sentTo, setSentTo] = useState<{ chapter: string; email: string } | null>(null);
  const isHydrated = useSyncExternalStore(subscribeToHydration, getHydratedSnapshot, getServerHydrationSnapshot);

  const chapterRef = useRef<HTMLSelectElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const schoolRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const chapter = isChapterId(chapterId) ? getChapter(chapterId) : null;
  const recipients = chapter ? chapter.recipients.presentations : [];

  const subject = `Presentation request${school.trim() ? ` - ${school.trim()}` : ""}${chapter ? ` (${chapter.name} chapter)` : ""}`;
  const body = [
      `Hello${chapter ? ` ${chapter.name}` : ""} Future of STEM team,`,
      "",
      "I'd like to request a presentation for my students.",
      "",
      `School and town: ${school.trim() || "[school and town]"}`,
      `My name: ${name.trim() || "[your name]"}`,
      `Reply email: ${replyEmail.trim() || "[your email]"}`,
      `Grades: ${grades.length ? grades.join(", ") : "[not sure yet]"}`,
      `Who would attend: ${group || "[not sure yet]"}`,
      `Dates or weeks that work: ${dates.trim() || "[not sure yet]"}`,
      "",
      "Anything you should know:",
      notes.trim() || "[nothing yet]",
    ].join("\n");
  const mailtoHref = `mailto:${mailtoRecipients(recipients)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  function clearError(field: Field) {
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function validate() {
    const next: FieldErrors = {};
    if (!chapter) next.chapter = "Choose the chapter closest to your school.";
    if (!name.trim()) next.name = "Enter your name.";
    if (!replyEmail.trim()) next.replyEmail = "Enter the email we should reply to.";
    else if (!emailPattern.test(replyEmail.trim())) next.replyEmail = "Enter an email address like name@school.org.";
    if (!school.trim()) next.school = "Enter your school and town.";
    setErrors(next);
    const first = (["chapter", "name", "replyEmail", "school"] as const).find((field) => next[field]);
    const focusTargets = { chapter: chapterRef, name: nameRef, replyEmail: emailRef, school: schoolRef };
    if (first) focusTargets[first].current?.focus();
    return !first;
  }

  function toggleGrade(grade: string) {
    setGrades((current) =>
      current.includes(grade) ? current.filter((item) => item !== grade) : [...current, grade].sort(),
    );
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
    if (sendState === "sending" || !validate() || !chapter) return;
    setSendState("sending");
    setSendMessage("");
    const fallback = `Use "Open in your email app" or "Copy the request" below and send it to ${recipients.join(", ")}.`;

    const response = await fetch(contactEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "presentation_request",
        campusCode: chapter.id,
        name: name.trim(),
        replyEmail: replyEmail.trim(),
        schoolName: school.trim(),
        grades: grades.join(", "),
        groupSize: group,
        visitDates: dates.trim(),
        visitNotes: notes.trim(),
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
      setSentTo({ chapter: chapter.name, email: replyEmail.trim() });
      setSendState("sent");
      showStatus();
      return;
    }

    const recovery = contactFailureRecovery(result, fallback);
    setSendState("failed");
    setSendMessage(recovery.message);
    showStatus();
  }

  if (sendState === "sent" && sentTo) {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="border-t-2 border-fos-ink pt-8 outline-none">
        <h2 className="font-heading text-3xl font-extrabold leading-tight md:text-4xl">Request sent to the {sentTo.chapter} chapter</h2>
        <h3 className="mt-8 font-heading text-xl font-bold">What happens next</h3>
        <p className="mt-2 max-w-xl text-base leading-7 text-fos-ink/80">
          A member of the {sentTo.chapter} chapter will email you at {sentTo.email} to agree on a date. Nothing is
          booked until then.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={sendRequest} noValidate data-hydrated={isHydrated ? "true" : "false"} className="border-t-2 border-fos-ink pt-8">
      <fieldset disabled={!isHydrated} className="contents">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(event) => setWebsite(event.target.value)} className="hidden" />

        <div className="grid gap-7">
          <div>
            <label htmlFor="request-chapter" className={labelClass}>Closest chapter</label>
            <p id="request-chapter-hint" className={hintClass}>Your request goes to that chapter&apos;s team.</p>
            <select
              ref={chapterRef}
              id="request-chapter"
              name="chapter"
              value={chapterId}
              onChange={(event) => { setChapterId(event.target.value); clearError("chapter"); }}
              aria-invalid={errors.chapter ? true : undefined}
              aria-describedby={cn("request-chapter-hint", errors.chapter && "request-chapter-error")}
              className={cn(inputClass, "sm:max-w-sm", errors.chapter && "border-fos-red")}
            >
              <option value="">Choose a chapter</option>
              {chapters.map((option) => <option key={option.id} value={option.id}>{option.fullName}</option>)}
            </select>
            {errors.chapter ? <p id="request-chapter-error" className={errorClass}>{errors.chapter}</p> : null}
          </div>

          <div className="grid gap-7 sm:grid-cols-2 sm:gap-6">
            <div>
              <label htmlFor="request-name" className={labelClass}>Your name</label>
              <input
                ref={nameRef}
                id="request-name"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(event) => { setName(event.target.value); clearError("name"); }}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "request-name-error" : undefined}
                className={cn(inputClass, errors.name && "border-fos-red")}
              />
              {errors.name ? <p id="request-name-error" className={errorClass}>{errors.name}</p> : null}
            </div>
            <div>
              <label htmlFor="request-email" className={labelClass}>School email</label>
              <input
                ref={emailRef}
                id="request-email"
                name="replyEmail"
                type="email"
                inputMode="email"
                autoComplete="email"
                spellCheck={false}
                value={replyEmail}
                onChange={(event) => { setReplyEmail(event.target.value); clearError("replyEmail"); }}
                aria-invalid={errors.replyEmail ? true : undefined}
                aria-describedby={errors.replyEmail ? "request-email-error" : undefined}
                className={cn(inputClass, errors.replyEmail && "border-fos-red")}
              />
              {errors.replyEmail ? <p id="request-email-error" className={errorClass}>{errors.replyEmail}</p> : null}
            </div>
          </div>

          <div>
            <label htmlFor="request-school" className={labelClass}>School and town</label>
            <input
              ref={schoolRef}
              id="request-school"
              name="school"
              autoComplete="organization"
              value={school}
              onChange={(event) => { setSchool(event.target.value); clearError("school"); }}
              aria-invalid={errors.school ? true : undefined}
              aria-describedby={errors.school ? "request-school-error" : undefined}
              className={cn(inputClass, errors.school && "border-fos-red")}
            />
            {errors.school ? <p id="request-school-error" className={errorClass}>{errors.school}</p> : null}
          </div>

          <fieldset>
            <legend className={labelClass}>Grades <span className="font-sans text-sm font-normal text-fos-ink/65">(optional)</span></legend>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
              {gradeOptions.map((grade) => (
                <label key={grade} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-base">
                  <input type="checkbox" checked={grades.includes(grade)} onChange={() => toggleGrade(grade)} className="h-5 w-5 accent-[#006b63]" />
                  Grade {grade}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className={labelClass}>Who would attend <span className="font-sans text-sm font-normal text-fos-ink/65">(optional)</span></legend>
            <div className="mt-2 grid gap-1 sm:grid-cols-2">
              {groupOptions.map((option) => (
                <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-base">
                  <input type="radio" name="group" value={option} checked={group === option} onChange={() => setGroup(option)} className="h-5 w-5 accent-[#006b63]" />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="request-dates" className={labelClass}>Dates or weeks that work <span className="font-sans text-sm font-normal text-fos-ink/65">(optional)</span></label>
            <p id="request-dates-hint" className={hintClass}>A few options helps. Leave it blank if you&apos;re not sure yet.</p>
            <input id="request-dates" name="dates" value={dates} onChange={(event) => setDates(event.target.value)} aria-describedby="request-dates-hint" className={inputClass} />
          </div>

          <div>
            <label htmlFor="request-notes" className={labelClass}>Anything we should know <span className="font-sans text-sm font-normal text-fos-ink/65">(optional)</span></label>
            <p id="request-notes-hint" className={hintClass}>Where to park and check in, the room, or what your students are curious about.</p>
            <textarea id="request-notes" name="notes" rows={4} value={notes} onChange={(event) => setNotes(event.target.value)} aria-describedby="request-notes-hint" className={cn(inputClass, "h-auto min-h-28 resize-y py-3")} />
          </div>
        </div>

        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <button
            type="submit"
            disabled={!isHydrated || sendState === "sending"}
            className="inline-flex h-12 items-center justify-center border-2 border-fos-ink bg-fos-ink px-6 font-mono text-[0.75rem] font-bold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_#83d7cf] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#83d7cf] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
          >
            {sendState === "sending" ? "Sending…" : "Send request"}
          </button>
          {chapter ? (
            <a href={mailtoHref} className="inline-flex min-h-11 items-center font-semibold text-fos-primary underline underline-offset-4 hover:text-fos-ink">
              Open in your email app
            </a>
          ) : null}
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
