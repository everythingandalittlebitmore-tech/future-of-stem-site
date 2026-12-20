"use client";

import Link from "next/link";
import { ArrowRight, RefreshCcw } from "lucide-react";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader />

      <section className="relative flex flex-1 items-center px-5 py-16 md:px-8">
        <div className="pointer-events-none absolute inset-0 fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-3xl">
          <p className="fos-eyebrow text-fos-red">Something went wrong</p>
          <h1 className="mt-4 max-w-xl text-4xl font-extrabold leading-[1.02] md:text-5xl">
            This page didn&rsquo;t load.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-fos-ink/70">
            Try loading it again. If the problem continues, use one of the links below.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-12 items-center justify-center gap-2 border-2 border-fos-ink bg-fos-primary px-5 font-mono text-[0.74rem] font-bold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_#d9001b] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#d9001b]"
            >
              <RefreshCcw className="h-4 w-4" aria-hidden="true" />
              Try again
            </button>
            <Link
              href="/"
              className="inline-flex h-12 items-center justify-center gap-2 border-2 border-fos-ink bg-white px-5 font-mono text-[0.74rem] font-bold uppercase tracking-[0.08em] text-fos-ink no-underline transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0_rgba(22,33,31,0.3)]"
            >
              Go home
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            <Link href="/start" className="inline-flex min-h-11 items-center gap-1 text-fos-primary underline underline-offset-4">
              Find your campus
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link href="/ask" className="inline-flex min-h-11 items-center gap-1 text-fos-primary underline underline-offset-4">
              Ask Future of STEM
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link href="/tools" className="inline-flex min-h-11 items-center gap-1 text-fos-primary underline underline-offset-4">
              Open tools
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
