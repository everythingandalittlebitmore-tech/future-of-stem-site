import { chapters } from "@/lib/public-site/chapters";

export type PhotoCreditEntry = {
  subject: string;
  author: string;
  license: string;
  licenseUrl?: string;
  sourceUrl: string;
};

/**
 * Every photo of a real place on the site, for the Privacy page's credits list.
 * Campus photos come from the chapters file; add any other photo here.
 * Keep public/chapters/IMAGE-CREDITS.md in step with this list.
 */
export const photoCredits: readonly PhotoCreditEntry[] = [
  ...chapters.map((chapter) => ({ subject: chapter.photo.alt, ...chapter.photo.credit })),
  {
    subject: "Clemson's outdoor theater with Cooper Library behind it",
    author: "Yousef Abdul-Husain",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Clemson_University_Outdoor_Theater_and_Cooper_Library.jpg",
  },
];
