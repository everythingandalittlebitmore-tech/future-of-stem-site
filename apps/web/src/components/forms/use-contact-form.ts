"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type Values = Record<string, string>;
export type Rule = (value: string) => string;
export type Status = "idle" | "sending" | "failed" | "sent";

const SEND_TIMEOUT_MS = 20_000;

export const emailRule = (empty: string): Rule => (value) => {
  if (!value) return empty;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? "" : "That email is missing something. It should look like name@school.org.";
};
export const required = (message: string): Rule => (value) => (value ? "" : message);

/** Extra spaces, and the odd "mailto:" or trailing full stop from a paste, shouldn't stop anyone. */
const clean = (name: string, value: string) => {
  const trimmed = value.trim();
  return name === "email" ? trimmed.replace(/^mailto:/i, "").replace(/\s+/g, "").replace(/[.,;]+$/, "") : trimmed;
};

/**
 * One behaviour for every form on the site: keeps a draft in this browser tab, checks a field when the
 * person leaves it, takes them to the first mistake, sends once, and never says "sent" unless it was.
 */
export function useContactForm({ id, rules, toPayload, prefill }: { id: string; rules: Record<string, Rule>; toPayload: (values: Values, visit: string) => Record<string, unknown>; prefill?: (query: URLSearchParams) => Values }) {
  const form = useRef<HTMLFormElement>(null);
  const [ready, setReady] = useState(false);
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Values>({});
  const [status, setStatus] = useState<Status>("idle");
  const [problem, setProblem] = useState("");
  const sending = useRef(false);
  const sentAs = useRef("");
  const visit = useRef("");
  const key = `fos-draft-${id}`;

  const read = useCallback((): Values => {
    if (!form.current) return {};
    const out: Values = {};
    new FormData(form.current).forEach((value, name) => {
      if (typeof value === "string") out[name] = value;
    });
    return out;
  }, []);

  // Fields are uncontrolled, so anything typed before this script arrives on a slow phone stays put.
  useEffect(() => {
    const node = form.current;
    if (!node) return;
    let draft: Values = {};
    try {
      draft = JSON.parse(sessionStorage.getItem(key) ?? "{}") as Values;
    } catch {
      // Private windows can refuse storage. The form works without it.
    }
    const typed = read();
    // What a link asked for wins over an old draft, for example the major on "Ask about this major".
    for (const [name, value] of Object.entries({ ...draft, ...prefill?.(new URLSearchParams(window.location.search)) })) {
      if (typed[name] || !value) continue;
      const field = node.elements.namedItem(name);
      if (field instanceof RadioNodeList) field.value = value;
      else if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement) field.value = value;
    }
    visit.current = crypto.randomUUID?.() ?? String(Math.random()).slice(2);
    setValues(read());
    setReady(true);
  }, [key, prefill, read]);

  const check = useCallback((name: string, raw: string, force: boolean) => {
    const rule = rules[name];
    if (!rule) return "";
    const value = clean(name, raw);
    // Leaving an empty field isn't a mistake. Only sending is.
    return value || force ? rule(value) : "";
  }, [rules]);

  const onInput = useCallback((event: React.FormEvent<HTMLFormElement>) => {
    const next = read();
    setValues(next);
    try {
      const draft = { ...next };
      delete draft.website;
      sessionStorage.setItem(key, JSON.stringify(draft));
    } catch {
      // Storage is full or blocked.
    }
    const name = (event.target as HTMLInputElement).name;
    setErrors((current) => (current[name] ? { ...current, [name]: check(name, next[name] ?? "", true) } : current));
  }, [check, key, read]);

  const onBlur = useCallback((event: React.FocusEvent<HTMLFormElement>) => {
    const { name, value } = event.target as unknown as HTMLInputElement;
    if (!name || !rules[name]) return;
    const message = check(name, value, false);
    setErrors((current) => (current[name] === message ? current : { ...current, [name]: message }));
  }, [check, rules]);

  const focusField = useCallback((name: string) => {
    const field = form.current?.elements.namedItem(name);
    const node = field instanceof RadioNodeList ? (field[0] as HTMLElement) : (field as HTMLElement | null);
    node?.focus();
  }, []);

  const onSubmit = useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current) return;
    const raw = read();
    const found: Values = {};
    for (const name of Object.keys(rules)) {
      const message = check(name, raw[name] ?? "", true);
      if (message) found[name] = message;
    }
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      focusField(first);
      return;
    }
    const cleaned = Object.fromEntries(Object.entries(raw).map(([name, value]) => [name, clean(name, value)]));
    sending.current = true;
    setProblem("");
    setStatus("sending");
    let failure = "";
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
        body: JSON.stringify({
          ...toPayload(cleaned, visit.current),
          website: raw.website ?? "",
          sourcePath: window.location.pathname,
          ...(sentAs.current ? { corrects: sentAs.current } : {}),
        }),
      });
      const answer = (await response.json().catch(() => null)) as { ok?: boolean; mode?: string } | null;
      if (!response.ok || !answer?.ok) failure = answer?.mode === "rate_limited" ? "busy" : "failed";
    } catch {
      failure = "failed";
    }
    sending.current = false;
    if (failure) {
      setProblem(failure);
      setStatus("failed");
      return;
    }
    setValues(cleaned);
    sentAs.current = cleaned.email ?? "";
    try {
      sessionStorage.removeItem(key);
    } catch {
      // Nothing to clear.
    }
    setStatus("sent");
  }, [check, focusField, key, read, rules, toPayload]);

  /** Back to the form after sending, with everything still filled in and the email ready to fix. */
  const fixEmail = useCallback(() => {
    setStatus("idle");
    requestAnimationFrame(() => {
      const field = form.current?.elements.namedItem("email");
      if (field instanceof HTMLInputElement) {
        field.focus();
        field.select();
      }
    });
  }, []);

  return { form, ready, values, errors, status, problem, fixEmail, handlers: { onInput, onBlur, onSubmit } };
}
