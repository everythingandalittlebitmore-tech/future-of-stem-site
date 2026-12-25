"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import { useContactForm, type Rule, type Values } from "@/components/forms/use-contact-form";
import { Orbits } from "@/components/site/orbits";
import { CONTACT_EMAIL, mailTo } from "@/lib/public-site/chapters";

export type Field = {
  name: string;
  label: string;
  kind?: "text" | "email" | "area" | "select" | "choice";
  hint?: string;
  optional?: boolean;
  autoComplete?: string;
  max: number;
  rows?: number;
  options?: readonly { value: string; label: string; sub?: string; note?: string }[];
  /** "places" lays a choice out two by two, with a place under each name. */
  look?: "places";
};

export type ContactScreenProps = {
  id: string;
  title: React.ReactNode;
  intro: string;
  fields: readonly Field[];
  rules: Record<string, Rule>;
  send: string;
  toPayload: (values: Values, visit: string) => Record<string, unknown>;
  /** Values taken from the link that opened the page. */
  prefill?: (query: URLSearchParams) => Values;
  /** The message someone would send from their own email instead. Leave out where that makes no sense. */
  ownEmail?: (values: Values) => { subject: string; body: string };
  /** The line beside Niels's photo. */
  note?: string;
  sentTitle: string;
  sentIntro: (values: Values) => React.ReactNode;
  /** What goes under the confirmation, beside "What you sent". */
  sentExtra?: React.ReactNode;
  after?: React.ReactNode;
  /** The button that brings back an empty form. */
  again: string;
  /** Orbit lines to fill the colour panel when there's nothing to say in it. Desktop only. */
  art?: boolean;
  /** Facts beside the form on desktop and under it on phones. */
  children?: React.ReactNode;
};

function mailto({ subject, body }: { subject: string; body: string }) {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replaceAll("\n", "\r\n"))}`;
}

function FieldRow({ field, error, length, typo, onFixTypo }: { field: Field; error: string; length: number; typo: string; onFixTypo: () => void }) {
  const { name, label, hint, optional, max, kind = "text" } = field;
  const describedBy = [hint ? `${name}-hint` : "", `${name}-error`].filter(Boolean).join(" ");
  const shared = { id: name, name, maxLength: max, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined, "aria-required": optional ? undefined : true } as const;
  const words = (
    <>
      {label}
      {optional ? <span className="opt"> (optional)</span> : null}
      {hint ? <span className="hint" id={`${name}-hint`}>{hint}</span> : null}
    </>
  );
  const message = <p className="err" id={`${name}-error`} role="alert">{error}</p>;

  if (kind === "choice") return (
    <fieldset className="f" aria-describedby={describedBy}>
      <legend className="lab">{words}</legend>
      {message}
      <div className={field.look ? `choices ${field.look}` : "choices"}>
        {field.options?.map((option) => (
          <label key={option.value}>
            <input type="radio" name={name} value={option.value} />
            {option.sub ? <span>{option.label}<small>{option.sub}</small>{option.note ? <small>{option.note}</small> : null}</span> : <span>{option.label}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
  return (
    <div className="f">
      <label htmlFor={name}>{words}</label>
      {message}
      {kind === "area" ? <textarea className="in" rows={field.rows ?? 3} {...shared} /> : null}
      {kind === "select" ? (
        <select className="in" {...shared} defaultValue="">
          <option value="">Not sure</option>
          {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : null}
      {kind === "text" || kind === "email" ? (
        <input className="in" type={kind} autoComplete={field.autoComplete} {...(kind === "email" ? { inputMode: "email" as const, autoCapitalize: "none", spellCheck: false } : {})} {...shared} />
      ) : null}
      {kind === "email" ? <p className="typo" role="status">{typo ? <button type="button" onClick={onFixTypo}>Did you mean <b>{typo}</b>?</button> : null}</p> : null}
      {kind === "area" && length > max - 200 ? <p className="count" role="status">{max - length === 0 ? "That’s the most this box can hold." : `${max - length} characters left`}</p> : null}
    </div>
  );
}

/** The one screen behind Request a talk, Start a chapter, Ask a student and Feedback. */
export function ContactScreen(props: ContactScreenProps) {
  const { id, fields, rules, toPayload, prefill, ownEmail } = props;
  const { form, ready, values, errors, status, problem, typo, fixTypo, fixEmail, startOver, handlers } = useContactForm({ id, rules, toPayload, prefill });
  const sent = status === "sent";
  const sending = status === "sending";
  const heading = useRef<HTMLHeadingElement>(null);
  const failure = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const href = useMemo(() => {
    if (!ownEmail) return "";
    const trimmed = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.trim()]));
    return mailto(ownEmail(trimmed));
  }, [ownEmail, values]);

  useEffect(() => {
    if (!sent) return;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [sent]);
  useEffect(() => {
    if (status !== "failed") return;
    failure.current?.focus({ preventScroll: true });
    // The message sits right above the button, so showing the button shows both.
    button.current?.scrollIntoView({ block: "nearest" });
  }, [status]);

  const labelFor = (value: string, field: Field) => field.options?.find((option) => option.value === value)?.label ?? value;

  return (
    <div className={`screen${sent ? " is-sent" : ""}`}>
      <div className="top dark">
        <div className="in-side">
          {sent ? <h1 className="h1" ref={heading} tabIndex={-1}>{props.sentTitle}</h1> : <h1 className="h1">{props.title}</h1>}
          <div className="say">{sent ? props.sentIntro(values) : props.intro}</div>
          {sent && values.email ? <button type="button" className="txt fix" onClick={fixEmail}>Wrong address? Fix it and send again</button> : null}
        </div>
      </div>

      <div className="body">
        <form ref={form} noValidate hidden={sent} onInput={handlers.onInput} onBlur={handlers.onBlur} onSubmit={handlers.onSubmit} aria-busy={sending}>
          {fields.map((field) => <FieldRow key={field.name} field={field} error={errors[field.name] ?? ""} length={values[field.name]?.length ?? 0} typo={typo} onFixTypo={fixTypo} />)}
          <p className="hp" aria-hidden="true"><label>Leave this empty<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></p>
          {status === "failed" ? (
            <div className="fail" ref={failure} tabIndex={-1} role="alert">
              <h2>That didn’t send</h2>
              <p>
                Everything you typed is still here. {problem === "busy" ? "A lot of messages came from your connection at once, so wait a few minutes" : "Try again"}
                {href ? <>, or <a className="link" href={href}>send it from your own email</a>.</> : "."}
              </p>
            </div>
          ) : null}
          {/* Nothing can be sent until the script is ready, so a very early tap can't reload the page and lose what's typed. */}
          <button ref={button} className="btn send" type="submit" disabled={!ready} aria-disabled={sending || undefined}>
            {sending ? <><span className="spin" aria-hidden="true" />Sending</> : props.send}
          </button>
          <noscript><p className="own">This form needs JavaScript. Write to <a className="link" href={mailTo().href}>{CONTACT_EMAIL}</a> instead.</p></noscript>
          {props.note ? (
            <div className="to">
              <Image src="/leadership/niels-restrepo.webp" alt="" width={112} height={140} />
              <p>{props.note}</p>
            </div>
          ) : null}
        </form>

        {sent ? (
          <div className="sent">
            {props.sentExtra}
            <section>
              <h2>What you sent</h2>
              <dl>
                {fields.filter((field) => values[field.name]).map((field) => (
                  <div key={field.name}><dt>{field.label.replace(/\?$/, "")}</dt><dd>{labelFor(values[field.name], field)}</dd></div>
                ))}
              </dl>
            </section>
            <div className="after">
              {props.after}
              <button type="button" className="btn-2" onClick={startOver}>{props.again}</button>
            </div>
          </div>
        ) : null}
      </div>

      {props.children ? <div className="facts dark"><div className="in-side">{props.children}</div></div> : null}
      {props.art ? <div className="facts art" aria-hidden="true"><Orbits /></div> : null}
    </div>
  );
}
