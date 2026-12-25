import { pickMajors } from "@/content/all-majors";
import { schoolMajorDirectoryBySchool } from "@/content/school-major-directory";
import type { ChapterId } from "@/lib/public-site/chapters";

/** What differs between chapter pages. Everything else on them comes from chapters.ts. */
interface ChapterPageContent {
  /** The school's name on separate lines, for the big title. */
  title: readonly string[];
  hero: { src: string; width: number; height: number; position: string };
  intro: string;
  /** The founding chapter's numbers. They belong to Clemson only. */
  record?: string;
  about: string;
  study: { text?: string; majors?: { name: string; href: string }[]; all: { label: string; href: string } };
}

const newIntro = (near: string) => `We’re new. Starting in spring 2027, we’ll visit high schools near ${near} to talk about picking a STEM major and getting ready for college.`;
const newAbout = (first: string, near: string) => `${first} is starting the ${near} chapter in spring 2027. Join now and you’ll be one of its first members.`;

export const chapterPages: Record<ChapterId, ChapterPageContent> = {
  clemson: {
    title: ["Clemson"],
    hero: { src: "/chapters/photos/clemson-wide.webp", width: 1331, height: 883, position: "62% 0" },
    intro: "This is where it started. We’re Clemson students who visit high schools and share what we wish we’d known before picking a STEM major and starting college.",
    record: "In our first semester we gave 15+ talks at 10 schools, with 200+ attendees.",
    about: "Niels and Caleb started Future of STEM here at Clemson.",
    study: {
      majors: pickMajors(["Computer Science", "Nursing", "Mechanical Engineering", "Biomedical Engineering", "Architecture", "Biological Sciences", "Civil Engineering", "Chemistry", "Animal and Veterinary Sciences", "Physics"], "clemson"),
      all: { label: `See all ${schoolMajorDirectoryBySchool.clemson.length} majors`, href: "/majors?school=clemson" },
    },
  },
  mcphs: {
    title: ["MCPHS", "Boston"],
    hero: { src: "/chapters/photos/boston-campus.webp", width: 1054, height: 1176, position: "50% 40%" },
    intro: newIntro("Boston"),
    about: newAbout("Micheal", "Boston"),
    study: { text: "MCPHS keeps its own list of programs. Filter it by Boston.", all: { label: "See programs at mcphs.edu", href: "https://www.mcphs.edu/academics/programs" } },
  },
  "umass-lowell": {
    title: ["UMass", "Lowell"],
    hero: { src: "/chapters/photos/lowell-wide.webp", width: 1267, height: 913, position: "48% 50%" },
    intro: newIntro("Lowell"),
    about: newAbout("James", "Lowell"),
    study: {
      majors: pickMajors(["Biology", "Nursing", "Computer Science", "Plastics Engineering", "Mechanical Engineering", "Public Health", "Chemistry", "Exercise Science", "Physics", "Pharmaceutical Sciences"], "umass-lowell"),
      all: { label: `See all ${schoolMajorDirectoryBySchool["umass-lowell"].length} majors`, href: "/majors?school=umass-lowell" },
    },
  },
  "cu-boulder": {
    title: ["CU", "Boulder"],
    hero: { src: "/chapters/photos/boulder-wide.webp", width: 1800, height: 1350, position: "64% 50%" },
    intro: newIntro("Boulder"),
    about: newAbout("Aiden", "Boulder"),
    study: { text: "CU Boulder keeps its own list of majors.", all: { label: "See majors at colorado.edu", href: "https://www.colorado.edu/academics/programs/majors" } },
  },
};
