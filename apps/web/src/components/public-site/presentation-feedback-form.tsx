"use client";

import { type CSSProperties, type FormEvent, useRef, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { contactFailureRecovery, type ContactResponse } from "@/lib/public-site/contact";
import { contactEndpoint } from "@/lib/public-site/email";
import { createReviewRequestId, reviewRatingLabels, type ReviewRating } from "@/lib/public-site/review-routing";
import { cn } from "@/lib/utils";
import styles from "./presentation-feedback-form.module.css";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fieldClass = "h-12 rounded-xl border-fos-ink/20 bg-white px-4 text-base shadow-none focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/20";

type RatingVisual = {
  accent: string;
  faceBorder: string;
  faceFill: string;
  faceHighlight: string;
  faceShadow: string;
  tone: "concerned" | "disappointed" | "neutral" | "pleased" | "enthusiastic";
};

const ratingVisuals: Record<ReviewRating, RatingVisual> = {
  1: { accent: "#C94B43", faceBorder: "#B83F38", faceFill: "#E97861", faceHighlight: "#FFD8CE", faceShadow: "rgba(72, 55, 38, 0.12)", tone: "concerned" },
  2: { accent: "#D8792F", faceBorder: "#C66B27", faceFill: "#ED9B43", faceHighlight: "#FFE2B8", faceShadow: "rgba(184, 94, 29, 0.22)", tone: "disappointed" },
  3: { accent: "#D7A23A", faceBorder: "#B87D0D", faceFill: "#E4AD32", faceHighlight: "#FFE8A3", faceShadow: "rgba(184, 125, 13, 0.2)", tone: "neutral" },
  4: { accent: "#C4AD25", faceBorder: "#B59617", faceFill: "#EBCD3F", faceHighlight: "#FFF3B0", faceShadow: "rgba(181, 150, 23, 0.22)", tone: "pleased" },
  5: { accent: "#1D8755", faceBorder: "#B59617", faceFill: "#F4DA50", faceHighlight: "#FFF6BF", faceShadow: "rgba(181, 150, 23, 0.28)", tone: "enthusiastic" },
};

type RatingStyle = CSSProperties & {
  "--rating-accent": string;
  "--rating-face-border": string;
  "--rating-face-fill": string;
  "--rating-face-highlight": string;
  "--rating-face-shadow": string;
  "--rating-progress": string;
};

export function PresentationFeedbackForm() {
  const [rating, setRating] = useState<ReviewRating | null>(null);
  const [sliderValue, setSliderValue] = useState<ReviewRating>(3);
  const [feedback, setFeedback] = useState("");
  const [replyEmail, setReplyEmail] = useState("");
  const [errors, setErrors] = useState<{ rating?: string; replyEmail?: string }>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [message, setMessage] = useState("");
  const rangeRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const submissionTokenRef = useRef<string | null>(null);
  const visibleRating = rating ?? sliderValue;
  const ratingLabel = reviewRatingLabels[visibleRating];
  const progress = ((sliderValue - 1) / 4) * 100;
  const ratingVisual = ratingVisuals[visibleRating];

  function chooseRating(value: number) {
    const next = Math.min(5, Math.max(1, Math.round(value))) as ReviewRating;
    setSliderValue(next);
    setRating(next);
    setErrors((current) => ({ ...current, rating: undefined }));
  }

  function validate() {
    const next: { rating?: string; replyEmail?: string } = {};
    if (!rating) next.rating = "Choose a rating before sending your feedback.";
    if (replyEmail.trim() && !emailPattern.test(replyEmail.trim())) {
      next.replyEmail = "Enter a valid email address or leave this field blank.";
    }
    setErrors(next);
    if (next.rating) rangeRef.current?.focus();
    else if (next.replyEmail) emailRef.current?.focus();
    return Object.keys(next).length === 0;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending" || state === "sent" || !validate() || !rating) return;
    setState("sending");
    setMessage("");
    const requestId = createReviewRequestId();
    const submissionToken = submissionTokenRef.current ?? crypto.randomUUID();
    submissionTokenRef.current = submissionToken;

    try {
      const response = await fetch(contactEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "review",
          campusCode: "clemson",
          schoolName: "Clemson University",
          schoolLabel: "Clemson",
          rating,
          feedback: feedback.trim(),
          replyEmail: replyEmail.trim(),
          requestId,
          submissionToken,
          sourcePath: window.location.pathname + window.location.search,
          website: "",
        }),
      });
      const value: unknown = await response.json().catch(() => null);
      if (response.ok && isContactSendSuccess(value)) {
        submissionTokenRef.current = crypto.randomUUID();
        setState("sent");
        setMessage("Feedback sent. Thank you for helping us improve. Your reference is " + requestId + ".");
        return;
      }
      const recovery = contactFailureRecovery(value, "Please keep your feedback and try again later.");
      setState("failed");
      setMessage(recovery.message);
    } catch {
      setState("failed");
      setMessage("The feedback was not sent. Please keep your text and try again later.");
    }
  }

  const ratingStyle: RatingStyle = {
    "--rating-accent": ratingVisual.accent,
    "--rating-face-border": ratingVisual.faceBorder,
    "--rating-face-fill": ratingVisual.faceFill,
    "--rating-face-highlight": ratingVisual.faceHighlight,
    "--rating-face-shadow": ratingVisual.faceShadow,
    "--rating-progress": progress + "%",
  };

  return (
    <form onSubmit={submit} noValidate className="rounded-[1.75rem] border border-fos-ink/12 bg-white p-5 shadow-[0_30px_90px_-55px_rgba(18,35,31,0.55)] sm:p-8">
      <div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div>
            <p className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.18em] text-fos-primary">Presentation feedback</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em] text-fos-ink sm:text-3xl">How helpful was this presentation?</h2>
          </div>
          <div className="min-w-24 text-left sm:pt-1 sm:text-right" aria-live="polite">
            <p className="text-sm font-bold text-fos-primary">{rating ? rating + "/5" : "Move to rate"}</p>
            <p className="mt-1 text-xs font-medium text-fos-ink/70">{rating ? ratingLabel : "Starts in the middle"}</p>
          </div>
        </div>
        <p id="review-rating-help" className="mt-2 text-sm leading-6 text-fos-ink/70">Drag the circle to let us know what you think.</p>

        <div
          data-testid="presentation-rating-card"
          data-rating={visibleRating}
          data-rating-selected={rating ? "true" : "false"}
          data-rating-tone={ratingVisual.tone}
          className={styles.ratingCard}
          style={ratingStyle}
        >
          <RatingFace rating={visibleRating} tone={ratingVisual.tone} />

          <div className={styles.sliderColumn}>
            <div className={styles.rangeWrap}>
              <div className={styles.marks} data-testid="presentation-rating-marks" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((mark) => <span key={mark} data-rating-mark={mark} className={styles.mark} />)}
              </div>
              <input
                ref={rangeRef}
                id="presentation-rating"
                name="rating"
                className={styles.range}
                type="range"
                min="1"
                max="5"
                step="1"
                value={sliderValue}
                onChange={(event) => chooseRating(Number(event.target.value))}
                onClick={(event) => chooseRating(Number(event.currentTarget.value))}
                aria-label="Presentation helpfulness rating"
                aria-describedby={errors.rating ? "review-rating-error" : "review-rating-help"}
                aria-invalid={Boolean(errors.rating)}
                required
                aria-valuetext={rating ? rating + " out of 5, " + ratingLabel : "No rating selected; neutral starting preview"}
              />
            </div>
            <div className={styles.endLabels} aria-hidden="true">
              <span>Not helpful</span>
              <span>Extremely helpful</span>
            </div>
          </div>
        </div>
        {errors.rating ? <p id="review-rating-error" className="mt-2 text-sm font-medium text-red-700" role="alert">{errors.rating}</p> : null}
      </div>

      <div className="mt-5">
        <label htmlFor="presentation-feedback" className="text-sm font-semibold text-fos-ink">Anything you&apos;d like us to know? <span className="font-normal text-fos-ink/70">Optional</span></label>
        <Textarea id="presentation-feedback" name="feedback" autoComplete="off" value={feedback} onChange={(event) => setFeedback(event.target.value)} className="mt-2 min-h-24 resize-y rounded-xl border-fos-ink/20 bg-fos-cream/30 p-3.5 text-base leading-6 focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/20" placeholder="What worked? What could be better?" maxLength={4000} />
      </div>

      <div className="mt-5">
        <label htmlFor="presentation-email" className="text-sm font-semibold text-fos-ink">Want a response? <span className="font-normal text-fos-ink/70">Optional</span></label>
        <Input ref={emailRef} id="presentation-email" name="replyEmail" type="email" inputMode="email" autoComplete="email" spellCheck={false} value={replyEmail} onChange={(event) => { setReplyEmail(event.target.value); setErrors((current) => ({ ...current, replyEmail: undefined })); }} aria-invalid={Boolean(errors.replyEmail)} aria-describedby={errors.replyEmail ? "presentation-email-error" : "presentation-email-help"} className={cn(fieldClass, "mt-2")} placeholder="you@example.com" />
        <p id="presentation-email-help" className="mt-1.5 text-xs leading-5 text-fos-ink/70">Only include this if you want us to follow up.</p>
        {errors.replyEmail ? <p id="presentation-email-error" className="mt-2 text-sm font-medium text-red-700" role="alert">{errors.replyEmail}</p> : null}
      </div>

      <button type="submit" disabled={state === "sending" || state === "sent" || !rating} className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-fos-primary px-6 text-base font-bold text-white shadow-[0_18px_34px_-18px_rgba(0,107,99,0.9)] transition hover:bg-fos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">
        <Send className="size-5" aria-hidden="true" />{state === "sending" ? "Sending…" : state === "sent" ? "Feedback sent" : "Send feedback"}
      </button>
      <p className="mt-2 text-center text-xs leading-5 text-fos-ink/70">Sent privately to the Future of STEM Clemson inbox.</p>

      <div className="mt-3 min-h-8" role="status" aria-live="polite">
        {message ? <div className={cn("flex items-start gap-3 rounded-xl px-4 py-3 text-sm leading-6", state === "sent" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900")}>{state === "sent" ? <CheckCircle2 className="mt-1 size-4 shrink-0" aria-hidden="true" /> : null}<p>{message}</p></div> : null}
      </div>
    </form>
  );
}

function RatingFace({ rating, tone }: { rating: ReviewRating; tone: RatingVisual["tone"] }) {
  return (
    <div
      data-testid="presentation-rating-face"
      data-rating={rating}
      data-expression={tone}
      className={styles.faceShell}
      aria-hidden="true"
    >
      <div data-testid="presentation-rating-expression" className={styles.expression} key={rating}>
        <svg className={styles.face} viewBox="0 0 64 64" role="presentation">
        <defs>
          <linearGradient id="compact-review-face" x1="14" y1="8" x2="50" y2="57" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--rating-face-highlight)" />
            <stop offset="1" stopColor="var(--rating-face-fill)" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill="url(#compact-review-face)" stroke="var(--rating-face-border)" strokeWidth="1.5" />
          <g data-expression={tone}>
            <RatingExpression rating={rating} />
          </g>
        </svg>
      </div>
    </div>
  );
}

function RatingExpression({ rating }: { rating: ReviewRating }) {
  if (rating === 1) {
    return <>
      <path data-face-feature="brow" d="M18 20.5 L27 23" fill="none" stroke="#4A270F" strokeLinecap="round" strokeWidth="2.3" />
      <path data-face-feature="brow" d="M46 20.5 L37 23" fill="none" stroke="#4A270F" strokeLinecap="round" strokeWidth="2.3" />
      <circle data-face-feature="eye" cx="23" cy="28" r="2.3" fill="#4A270F" />
      <circle data-face-feature="eye" cx="41" cy="28" r="2.3" fill="#4A270F" />
      <path data-face-feature="frown" d="M19 43 Q32 33 45 43" fill="none" stroke="#4A270F" strokeLinecap="round" strokeWidth="3.2" />
    </>;
  }

  if (rating === 2) {
    return <>
      <path data-face-feature="brow" d="M18.5 21 L27 23" fill="none" stroke="#4A300B" strokeLinecap="round" strokeWidth="2.2" />
      <path data-face-feature="brow" d="M45.5 21 L37 23" fill="none" stroke="#4A300B" strokeLinecap="round" strokeWidth="2.2" />
      <circle data-face-feature="eye" cx="23" cy="27" r="2.6" fill="#4A300B" />
      <circle data-face-feature="eye" cx="41" cy="27" r="2.6" fill="#4A300B" />
      <path data-face-feature="frown" d="M20 41 Q32 34 44 41" fill="none" stroke="#4A300B" strokeLinecap="round" strokeWidth="3.2" />
    </>;
  }

  if (rating === 3) {
    return <>
      <circle data-face-feature="eye" cx="23" cy="26" r="2.7" fill="#4A3508" />
      <circle data-face-feature="eye" cx="41" cy="26" r="2.7" fill="#4A3508" />
      <path data-face-feature="neutral-mouth" d="M20 39 H44" fill="none" stroke="#4A3508" strokeLinecap="round" strokeWidth="3.2" />
    </>;
  }

  if (rating === 4) {
    return <>
      <circle data-face-feature="eye" cx="23" cy="25.5" r="2.7" fill="#4A3508" />
      <circle data-face-feature="eye" cx="41" cy="25.5" r="2.7" fill="#4A3508" />
      <path data-face-feature="closed-smile" d="M20 38 Q32 49 44 38" fill="none" stroke="#4A3508" strokeLinecap="round" strokeWidth="3.2" />
    </>;
  }

  return <>
    <ellipse data-face-feature="eye" cx="23" cy="25.5" rx="2.7" ry="3.2" fill="#3F3509" />
    <ellipse data-face-feature="eye" cx="41" cy="25.5" rx="2.7" ry="3.2" fill="#3F3509" />
    <path data-face-feature="open-smile" d="M18 37.5 Q32 42 46 37.5 Q44 47 32 47.5 Q20 47 18 37.5 Z" fill="#493609" />
  </>;
}

function isContactSendSuccess(value: unknown): value is Extract<ContactResponse, { ok: true }> & { mode: "sent" } {
  return Boolean(
    value
      && typeof value === "object"
      && "ok" in value
      && "mode" in value
      && (value as { ok?: unknown }).ok === true
      && (value as { mode?: unknown }).mode === "sent",
  );
}
