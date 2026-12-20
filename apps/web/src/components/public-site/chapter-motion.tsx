"use client";

import { useEffect } from "react";

export function ChapterMotion() {
  useEffect(() => {
    const chapter = document.querySelector<HTMLElement>(".chapter-design");
    if (!chapter) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 768px)");
    const images = chapter.querySelectorAll<HTMLElement>("[data-entrance]");
    let observer: IntersectionObserver | undefined;
    function configure() {
      observer?.disconnect();
      images.forEach(image => image.classList.remove("chapter-image-enter"));
      if (reduced.matches || !desktop.matches || !("IntersectionObserver" in window)) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.intersectionRatio < .2) continue;
          const image = entry.target as HTMLElement;
          if (!image.dataset.entered) {
            image.dataset.entered = "true";
            image.classList.add("chapter-image-enter");
          }
          observer?.unobserve(image);
        }
      }, { threshold: .2 });
      images.forEach(image => {
        const box = image.getBoundingClientRect();
        if (box.top < innerHeight && box.bottom > 0) image.dataset.entered = "true";
        else if (!image.dataset.entered) observer?.observe(image);
      });
    }
    function focusFragment() {
      if (location.hash === "#what-we-do") document.getElementById("what-we-do")?.focus({ preventScroll: true });
    }
    function cueClick(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest(".scroll-cue") && location.hash === "#what-we-do") focusFragment();
    }
    configure();
    focusFragment();
    chapter.addEventListener("click", cueClick);
    window.addEventListener("hashchange", focusFragment);
    reduced.addEventListener("change", configure);
    desktop.addEventListener("change", configure);
    return () => {
      observer?.disconnect();
      chapter.removeEventListener("click", cueClick);
      window.removeEventListener("hashchange", focusFragment);
      reduced.removeEventListener("change", configure);
      desktop.removeEventListener("change", configure);
    };
  }, []);
  return null;
}
