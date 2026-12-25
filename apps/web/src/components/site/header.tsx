"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const nav = [
  { label: "Chapters", href: "/#chapters", match: ["/schools", "/chapters"] },
  { label: "Majors", href: "/majors", match: ["/majors"] },
  { label: "Tools", href: "/tools", match: ["/tools"] },
  { label: "Ask a student", href: "/ask", match: ["/ask"] },
] as const;

const inside = (path: string, prefixes: readonly string[]) =>
  prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));

/**
 * `cta` hides the header's button on the request page itself. "quiet" makes it an outline on pages with
 * their own thing to do, and leaves it to the menu on phones. `waitForHero` keeps it out of the way
 * on phones until the page's own big button has scrolled past, so there are never two side by side.
 */
export function SiteHeader({ cta = true, waitForHero = false, request }: { cta?: boolean | "quiet"; waitForHero?: boolean; request: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [passed, setPassed] = useState(!waitForHero);
  const button = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!waitForHero) return;
    const target = document.querySelector("[data-hero-action]");
    if (!target) return;
    const watcher = new IntersectionObserver(([entry]) => {
      setPassed(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    watcher.observe(target);
    return () => watcher.disconnect();
  }, [waitForHero]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPress = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  return (
    <header ref={header} onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }} className={`hd${cta === "quiet" ? " quiet" : ""}${open ? " open" : ""}${passed || open ? "" : " waiting"}`}>
      <div className="stripe" aria-hidden="true" />
      <div className="wrap">
        <Link className="brand" href="/" aria-label="Future of STEM home">
          <Image src="/fos-logo-mark.png" alt="" width={196} height={80} priority />
          <span>Future of STEM</span>
        </Link>
        <nav ref={menu} id="site-menu" aria-label="Main">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={inside(path, item.match) ? "true" : undefined}>
              {item.label}
            </Link>
          ))}
          <Link className="m-only" href="/chapters/new" onClick={() => setOpen(false)}>Start a chapter</Link>
        </nav>
        {cta ? <Link className="go" href={request}>Request a talk</Link> : null}
        <button ref={button} className="menu" type="button" aria-expanded={open} aria-controls="site-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={(event) => {
          setOpen(!open);
          // Opened from the keyboard or a screen reader, so go straight to the first link.
          if (!open && event.detail === 0) requestAnimationFrame(() => menu.current?.querySelector("a")?.focus());
        }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d={open ? "M5 5l12 12M17 5L5 17" : "M3 6h16M3 11h16M3 16h16"} />
          </svg>
        </button>
      </div>
    </header>
  );
}
