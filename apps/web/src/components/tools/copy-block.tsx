"use client";

import { Check, ChevronDown, Copy } from "lucide-react";
import { useState } from "react";

type CopyBlockProps = {
  label: string;
  text: string;
  helper?: string;
};

export function CopyBlock({ label, text, helper }: CopyBlockProps) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  async function copyText() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        copyWithTextarea(text);
      }
    } catch {
      copyWithTextarea(text);
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  function copyWithTextarea(value: string) {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }

  return (
    <div className="overflow-hidden border-2 border-fos-ink/25 bg-white">
      <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-fos-ink">{label}</p>
          {helper ? <p className="mt-0.5 text-xs leading-5 text-fos-ink/70">{helper}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-expanded={open}
            className="inline-flex min-h-11 items-center gap-1.5 border-2 border-fos-ink/25 bg-white px-3 font-mono text-[0.68rem] font-bold uppercase tracking-[0.08em] text-fos-ink transition hover:border-fos-ink"
          >
            <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            {open ? "Hide" : "View"}
          </button>
          <button
            type="button"
            onClick={copyText}
            className="inline-flex min-h-11 items-center gap-1.5 border-2 border-fos-ink bg-fos-ink px-3 font-mono text-[0.68rem] font-bold uppercase tracking-[0.08em] text-fos-cream transition hover:-translate-y-0.5 hover:shadow-[3px_3px_0_rgba(0,107,99,0.5)]"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
      {open ? (
        <pre className="max-h-60 overflow-auto whitespace-pre-wrap border-t-2 border-fos-ink bg-fos-ink p-4 font-mono text-xs leading-5 text-fos-mint">
          <code>{text}</code>
        </pre>
      ) : null}
    </div>
  );
}
