import type { Metadata } from "next";

/** Every page's address, tab title and search description. The major pages write their own. */
export const pages = [
  { path: "/", title: "Future of STEM", description: "College STEM students who visit high schools to talk about choosing a STEM major and getting ready for college. It’s free." },
  { path: "/request", title: "Request a talk | Future of STEM", description: "Ask college STEM students to visit your high school class. Free, in person, about 45 minutes, on choosing a STEM major and getting ready for college." },
  { path: "/schools/clemson", title: "Future of STEM at Clemson", description: "The first Future of STEM chapter, run by Niels Restrepo, Caleb Milam and Drake Jones. Join it, or ask us to visit your high school class." },
  { path: "/schools/mcphs", title: "Future of STEM at MCPHS Boston", description: "A new Future of STEM chapter in Boston, starting in spring 2027. Michael McNaught is its president. Join it, or ask us to visit your high school class." },
  { path: "/schools/umass-lowell", title: "Future of STEM at UMass Lowell", description: "A new Future of STEM chapter in Lowell, starting in spring 2027. James Sciacca is its president. Join it, or ask us to visit your high school class." },
  { path: "/schools/cu-boulder", title: "Future of STEM at CU Boulder", description: "A new Future of STEM chapter in Boulder, starting in spring 2027. Aiden Paquette is its president. Join it, or ask us to visit your high school class." },
  { path: "/team", title: "Our team | Future of STEM", description: "Niels Restrepo, Caleb Milam and Drake Jones run Future of STEM at Clemson. Michael McNaught, James Sciacca and Aiden Paquette are the chapter presidents at MCPHS Boston, UMass Lowell and CU Boulder." },
  { path: "/chapters/new", title: "Start a chapter | Future of STEM", description: "Want Future of STEM at your college? Tell us where you are and we’ll talk it through." },
  { path: "/ask", title: "Ask a student | Future of STEM", description: "Ask a Clemson STEM student about a major, a class or getting ready for college, and get an answer by email." },
  { path: "/feedback", title: "How was the talk? | Future of STEM", description: "Tell us how the Future of STEM talk at your school went.", hidden: true },
  { path: "/majors", title: "Majors at Clemson | Future of STEM", description: "Every STEM major at Clemson, with the degree, jobs and pay for each. Search by name, by job or by what you like doing." },
  { path: "/majors/mcphs", title: "Majors at MCPHS | Future of STEM", description: "Science and health majors at MCPHS in Boston, with the degree, jobs and pay for each. Search by name or by job." },
  { path: "/majors/umass-lowell", title: "Majors at UMass Lowell | Future of STEM", description: "STEM majors at UMass Lowell, with the degree, jobs and pay for each. Search by name, by job or by what you like doing." },
  { path: "/majors/cu-boulder", title: "Majors at CU Boulder | Future of STEM", description: "STEM majors at CU Boulder, with the degree, jobs and pay for each. Search by name, by job or by what you like doing." },
  { path: "/tools", title: "Tools | Future of STEM", description: "Free tools for college students: turn your class schedule into a calendar, one combined syllabus and a grade calculator, and find help for a class." },
  { path: "/tools/semester-setup", title: "Semester Setup | Future of STEM", description: "Use ChatGPT and our Excel templates to turn your schedule and syllabi into a calendar, one combined syllabus and a grade calculator." },
  { path: "/tools/class-help", title: "Help for Clemson classes | Future of STEM", description: "Free notes, videos, practice problems and tutoring for Clemson STEM classes, sorted by class." },
  { path: "/privacy", title: "Privacy | Future of STEM", description: "What each form sends and to whom, what stays on your device, and how to have something deleted." },
] as const satisfies readonly { path: string; title: string; description: string; hidden?: true }[];

export type PagePath = (typeof pages)[number]["path"];

/** Pages people should be able to find in a search. Feedback is only linked from a QR code after a talk. */
export const publicPages = pages.filter((page) => !("hidden" in page));

const HOME = "https://futureofstem.site";
export const siteUrl = (() => {
  try {
    const { protocol, origin } = new URL(process.env.NEXT_PUBLIC_SITE_URL?.trim() || HOME);
    return protocol === "https:" || protocol === "http:" ? origin : HOME;
  } catch {
    return HOME;
  }
})();
export const absoluteUrl = (path = "/") => new URL(path, `${siteUrl}/`).toString();

const shareImage = { url: absoluteUrl("/og.png"), width: 1200, height: 630, alt: "Future of STEM. College STEM students who visit high schools." };

export function pageMetadata({ path, title, description, hidden }: { path: string; title: string; description: string; hidden?: boolean }): Metadata {
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: { canonical: path },
    robots: { index: !hidden, follow: !hidden },
    openGraph: { type: "website", siteName: "Future of STEM", title, description, url: absoluteUrl(path), images: [shareImage] },
    twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
  };
}

export function metadataFor(path: PagePath): Metadata {
  return pageMetadata(pages.find((page) => page.path === path)!);
}
