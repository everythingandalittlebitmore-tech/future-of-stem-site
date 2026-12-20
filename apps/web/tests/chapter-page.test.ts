import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { ChapterPage } from "@/components/public-site/chapter-page";

vi.mock("next/navigation", () => ({usePathname: () => "/schools/umass-lowell"}));

it("renders a chapter with an introduction and one action", () => {
  const html = renderToStaticMarkup(createElement(ChapterPage, {
    campus: "umass-lowell",
    name: "UMass Lowell",
    intro: "Students are organizing a local chapter.",
    status: "Page in progress",
    theme: {"--accent": "#194b68"},
    actions: [{label: "Ask about starting a chapter", href: "/chapters/new"}],
  }));
  expect(html).toContain("at UMass Lowell.");
  expect(html).toContain("Page in progress");
  expect(html).toContain("--accent:#194b68");
  expect(html).not.toContain('class="hero-media"');
  expect(html).toContain('class="hero-button primary" href="/chapters/new"');
  expect(html).not.toContain('href="#what-we-do"');
  expect(html).not.toContain("Chapter impact");
});
