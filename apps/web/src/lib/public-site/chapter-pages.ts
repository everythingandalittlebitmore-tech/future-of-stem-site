import type { ChapterId } from "@/lib/public-site/chapters";

/** What differs between chapter pages. Everything else on them comes from chapters.ts. */
interface ChapterPageContent {
  /** The school's name on separate lines, for the big title. */
  title: readonly string[];
  /** One line under the title. */
  intro: string;
  /** What the president is doing, beside their photo. Only where there's one leader. */
  about?: string;
  /** The founding chapter's numbers. They belong to Clemson only. */
  record?: string;
}

export const chapterPages: Record<ChapterId, ChapterPageContent> = {
  clemson: {
    title: ["Clemson"],
    intro: "Where Future of STEM started. We visit high schools near Clemson.",
    record: "In our first semester we gave 15+ talks at 10 schools, with 200+ attendees.",
  },
  mcphs: {
    title: ["MCPHS", "Boston"],
    intro: "We start visiting Boston high schools in spring 2027.",
    about: "Micheal is starting the Boston chapter.",
  },
  "umass-lowell": {
    title: ["UMass", "Lowell"],
    intro: "Lowell’s first talks are in spring 2027.",
    about: "James is starting the Lowell chapter.",
  },
  "cu-boulder": {
    title: ["CU", "Boulder"],
    intro: "Boulder’s chapter starts in spring 2027.",
    about: "Aiden is starting the Boulder chapter.",
  },
};
