import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { ChapterMotion } from "./chapter-motion";
import { isChapterId } from "@/lib/public-site/chapters";
import "./chapter-design.css";
import "./chapter-interactions.css";

export type ChapterAction = { label: string; href: string };

export function ChapterPage({ campus, name, intro, image, actions, credit, status, theme, majorsHref = `/stem-majors?school=${campus}`, scrollLabel = "Scroll to explore", children }: {
  campus: string;
  name: string;
  intro: string;
  image?: ReactNode;
  actions: [ChapterAction, ...ChapterAction[]];
  credit?: ReactNode;
  status?: string;
  theme?: CSSProperties & Partial<Record<`--${string}`, string>>;
  majorsHref?: string;
  scrollLabel?: string;
  children?: ReactNode;
}) {
  return <main className="min-h-screen bg-fos-paper text-fos-ink">
    <SiteHeader majorsHref={majorsHref} presentationChapter={isChapterId(campus) ? campus : undefined} />
    <nav aria-label="Breadcrumb" className="mx-auto flex min-h-12 max-w-6xl items-center gap-4 px-5 text-sm">
      <Link href="/">Home</Link><span aria-hidden="true">/</span><Link className="inline-flex min-h-11 items-center" href="/start">All campuses</Link>
    </nav>
    <div className="chapter-design" data-campus={campus} style={theme}>
      <ChapterMotion />
      <section className={image ? "hero" : "hero hero-text-only"} aria-labelledby="hero-heading">
        <div className="hero-copy">
          <h1 id="hero-heading">Future of STEM<br /><span>at {name}.</span></h1>
          {status && <p className="chapter-status">{status}</p>}
          <p>{intro}</p>
          <div className="hero-actions">
            {actions.map(({href, label}, index) => <a key={href} className={`hero-button ${index === 0 ? "primary" : "secondary"}`} href={href}>{label}</a>)}
          </div>
        </div>
        {image && <div className="hero-media">{image}{credit}</div>}
        {children && <a className="scroll-cue" href="#what-we-do">{scrollLabel} <span aria-hidden="true">↓</span></a>}
      </section>
      {children && <div id="what-we-do" tabIndex={-1}>{children}</div>}
      <nav aria-label="Other campuses" className="wrap flex flex-wrap gap-x-6 py-6">
        <Link className="action" href="/start">Browse campuses</Link>
        <Link className="action" href="/chapters/new">Start a chapter</Link>
      </nav>
    </div>
    <SiteFooter majorsHref={majorsHref} campusName={name} />
  </main>;
}
