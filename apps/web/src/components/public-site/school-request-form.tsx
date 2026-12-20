"use client";

import { useMemo, useState } from "react";
import { Clipboard, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { buildMailtoHref, contactEndpoint, isFosInboxConfigured } from "@/lib/public-site/email";
import { publicStatusCopy } from "@/content/public-copy";
import { contactFailureRecovery } from "@/lib/public-site/contact";
import { cn } from "@/lib/utils";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = { school?: string; replyEmail?: string; note?: string };

export function SchoolRequestForm() {
  const [school, setSchool] = useState("");
  const [note, setNote] = useState("");
  const [replyEmail, setReplyEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const [sendState, setSendState] = useState<"idle" | "sending" | "sent" | "needs_setup" | "failed">("idle");
  const [sendMessage, setSendMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const inboxConfigured = isFosInboxConfigured();
  const fallbackInstruction = inboxConfigured
    ? "Use the email draft option below."
    : "Copy the request below and send it through your preferred contact method.";

  const subject = useMemo(() => {
    return `[Future of STEM] School request${school.trim() ? ` - ${school.trim()}` : ""}`;
  }, [school]);

  const body = useMemo(() => {
    return [
      "Future of STEM school request",
      "",
      `School: ${school || "[school name]"}`,
      `Reply email: ${replyEmail || "[reply email]"}`,
      "",
      "What I need:",
      note || "Please add this school or help me start a Future of STEM chapter.",
    ].join("\n");
  }, [note, replyEmail, school]);

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${body}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function clearFieldError(field: keyof FieldErrors) {
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function validate() {
    const nextErrors: FieldErrors = {};
    if (!school.trim()) nextErrors.school = "Add the school you want Future of STEM to consider.";
    if (!replyEmail.trim()) {
      nextErrors.replyEmail = "Add an email for any follow-up.";
    } else if (!emailPattern.test(replyEmail.trim())) {
      nextErrors.replyEmail = "Check the reply email for typos.";
    }
    if (!note.trim()) nextErrors.note = "Briefly describe the resources or chapter help you want.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSendState("failed");
      setSendMessage("Complete the three required fields, then send the request again.");
      return false;
    }
    return true;
  }

  async function sendRequest() {
    if (!validate()) return;
    setSendState("sending");
    setSendMessage("");
    const response = await fetch(contactEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "school_request",
        schoolName: school,
        replyEmail,
        schoolRequestNote: note,
        question: note,
        sourcePath: typeof window === "undefined" ? "" : window.location.pathname,
        website: "",
      }),
    }).catch(() => null);

    if (!response) {
      setSendState("failed");
      setSendMessage(`Could not reach the sending service. ${fallbackInstruction}`);
      return;
    }

    const result = await response.json().catch(() => ({}));
    if (response.ok && result.ok) {
      setSendState("sent");
      setSendMessage("School request sent to Future of STEM.");
      return;
    }

    const recovery = contactFailureRecovery(result, fallbackInstruction);
    setSendState(recovery.state);
    setSendMessage(recovery.message);
  }

  return (
    <Card className="rounded-none border-2 border-white/30 bg-white/10 text-white shadow-[6px_6px_0_rgba(0,0,0,0.2)] ring-0">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="h-6 rounded-full border border-[#83d7cf]/60 bg-[#83d7cf]/18 px-2.5 font-mono text-[0.64rem] font-bold uppercase tracking-[0.08em] text-[#83d7cf] hover:bg-[#83d7cf]/18">
            Request a school
          </Badge>
          <Badge variant="outline" className="h-6 rounded-full border-white/25 bg-white/5 px-2.5 font-mono text-[0.64rem] font-bold uppercase tracking-[0.08em] text-white">
            No login
          </Badge>
        </div>
        <CardTitle className="text-2xl font-extrabold">Do not see your campus?</CardTitle>
        <p className="text-sm leading-6 text-white/70">
          Send a prewritten request to Future of STEM. No account, no saved form, no database.
        </p>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Input
          aria-label="School name"
          value={school}
          onChange={(event) => {
            setSchool(event.target.value);
            clearFieldError("school");
          }}
          aria-invalid={errors.school ? true : undefined}
          placeholder="School name"
          className={cn("border-white/15 bg-white/95 text-foreground", errors.school && "border-red-300")}
        />
        {errors.school ? <p role="alert" className="text-sm text-red-100">{errors.school}</p> : null}
        <Input
          aria-label="School request reply email"
          value={replyEmail}
          onChange={(event) => {
            setReplyEmail(event.target.value);
            clearFieldError("replyEmail");
          }}
          aria-invalid={errors.replyEmail ? true : undefined}
          placeholder="Reply email"
          type="email"
          className={cn("border-white/15 bg-white/95 text-foreground", errors.replyEmail && "border-red-300")}
        />
        {errors.replyEmail ? <p role="alert" className="text-sm text-red-100">{errors.replyEmail}</p> : null}
        <Textarea
          aria-label="School request note"
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
            clearFieldError("note");
          }}
          aria-invalid={errors.note ? true : undefined}
          placeholder="Tell us whether you want a chapter, resources, or other help."
          className={cn("min-h-24 resize-none border-white/15 bg-white/95 text-foreground", errors.note && "border-red-300")}
        />
        {errors.note ? <p role="alert" className="text-sm text-red-100">{errors.note}</p> : null}
        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            type="button"
            className="h-11 rounded-none border-2 border-[#102321] bg-[#83d7cf] font-mono text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[#102321] shadow-[3px_3px_0_rgba(0,0,0,0.35)] transition hover:-translate-y-0.5 hover:bg-[#9ee2dc] hover:shadow-[5px_5px_0_rgba(0,0,0,0.35)]"
            onClick={sendRequest}
            disabled={sendState === "sending"}
          >
            <Send className="h-4 w-4" />
            {sendState === "sending" ? publicStatusCopy.sending : "Send request"}
          </Button>
          {inboxConfigured ? (
            <a
              href={buildMailtoHref(subject, body)}
              className="inline-flex h-11 items-center justify-center gap-2 border-2 border-white/25 bg-white/5 px-4 font-mono text-[0.72rem] font-bold uppercase tracking-[0.08em] text-white no-underline transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-white/30"
            >
              Open draft fallback
            </a>
          ) : null}
        </div>
        {sendMessage ? (
          <div
            role={sendState === "sent" ? "status" : "alert"}
            aria-live={sendState === "sent" ? "polite" : "assertive"}
            aria-atomic="true"
            className={cn(
              "rounded-lg border p-3 text-sm",
              sendState === "sent" ? "border-emerald-300/50 bg-emerald-300/14 text-emerald-50" : "border-white/15 bg-white/5 text-white/75",
            )}
          >
            {sendMessage}
          </div>
        ) : null}
        <div className="grid gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-none border-2 border-white/25 bg-white/5 font-mono text-[0.72rem] font-bold uppercase tracking-[0.08em] text-white hover:bg-white/10 hover:text-white"
            onClick={copyRequest}
          >
            <Clipboard className="h-4 w-4" />
            {copied ? "Copied" : "Copy request"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
