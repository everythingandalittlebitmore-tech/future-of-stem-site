import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ChapterLeadership, type ChapterLeader } from "@/components/public-site/chapter-leadership";

const fixture: ChapterLeader = {
  name: "Example Officer", role: "President", portrait: "/chapters/person-1.jpg",
  contribution: "Fictional test fixture", linkedinUrl: "https://www.linkedin.com/in/example-officer/",
};
describe("Chapter president profile", () => {
  it("places the confirmed LinkedIn action inside the portrait card", () => {
    const html = renderToStaticMarkup(createElement(ChapterLeadership, {leaders:[fixture]}));
    expect(html).toContain('href="https://www.linkedin.com/in/example-officer/"');
    expect(html).toContain('aria-label="View Example Officer on LinkedIn"');
    expect(html).toContain('<h3>Example Officer</h3>');
    expect(html).toMatch(/<a class="leader-link"[^]*<\/a><\/div><\/article>/);
    expect(html).toMatch(/class="people-grid count-\d"/);
  });
  it.each([undefined, "javascript:alert(1)", "https://linkedin.com.evil.test/in/example/", "https://www.linkedin.com/company/example/"])("keeps an unapproved destination as text: %s", linkedinUrl => {
    const html = renderToStaticMarkup(createElement(ChapterLeadership, {leaders:[{...fixture,linkedinUrl}]}));
    expect(html).toContain("Example Officer");
    expect(html).not.toContain("<a ");
  });
  it("uses initials when a portrait is unavailable", () => {
    expect(renderToStaticMarkup(createElement(ChapterLeadership, {leaders:[{...fixture,portrait:undefined}]}))).toContain('aria-hidden="true">EO</div>');
  });
});
