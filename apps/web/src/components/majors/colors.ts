import type { MajorDirectoryCategory } from "@/content/school-major-directory-types";

/** Each subject has one flat colour, used for its dot in the list and the top of its pages. */
export const subjectColors: Record<MajorDirectoryCategory, string> = {
  Science: "#83d7cf",
  Technology: "#a5cce2",
  Engineering: "#f7b674",
  "Math & Data": "#f3d692",
  Health: "#eeb1bf",
  Environment: "#b9d59a",
};

export const subjectName = (category: MajorDirectoryCategory) => (category === "Math & Data" ? "Math and data" : category);
