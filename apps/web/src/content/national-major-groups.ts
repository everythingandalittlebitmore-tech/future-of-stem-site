import { expandedNationalMajorOutcomes } from "@/content/national-major-outcomes-expanded";

export type NationalGroup = keyof typeof expandedNationalMajorOutcomes;

/** Which Federal Reserve Bank of New York group each program's pay and jobs figures come from. */
export const nationalGroupFor: Record<string, NationalGroup> = {
  "actuarial-science": "Mathematics",
  agribusiness: "Agriculture",
  agriculture: "Agriculture",
  "animal-science": "Animal and Plant Sciences",
  architecture: "Architecture",
  "artificial-intelligence": "Computer Science",
  biochemistry: "Biochemistry",
  biology: "Biology",
  "biomedical-engineering": "Miscellaneous Engineering",
  "biosystems-engineering": "Miscellaneous Engineering",
  "chemical-engineering": "Chemical Engineering",
  chemistry: "Chemistry",
  "civil-engineering": "Civil Engineering",
  "computer-engineering": "Computer Engineering",
  "computer-science": "Computer Science",
  construction: "Construction Services",
  "data-science": "Computer Science",
  "earth-sciences": "Earth Sciences",
  economics: "Economics",
  "electrical-engineering": "Electrical Engineering",
  "environmental-engineering": "Miscellaneous Engineering",
  "environmental-science": "Environmental Studies",
  "exercise-science": "Treatment Therapy",
  "general-engineering": "General Engineering",
  genetics: "Miscellaneous Biological Science",
  "health-science": "Health Services",
  "industrial-engineering": "Industrial Engineering",
  "information-systems": "Information Systems & Management",
  "materials-engineering": "Miscellaneous Engineering",
  mathematics: "Mathematics",
  "mechanical-engineering": "Mechanical Engineering",
  "medical-laboratory": "Medical Technicians",
  meteorology: "Earth Sciences",
  microbiology: "Miscellaneous Biological Science",
  "natural-resources": "Environmental Studies",
  nursing: "Nursing",
  nutrition: "Nutrition Sciences",
  "packaging-science": "Engineering Technologies",
  "pharmaceutical-sciences": "Pharmacy",
  physics: "Physics",
  "plant-science": "Animal and Plant Sciences",
  statistics: "Mathematics",
};

/** Majors whose jobs belong to a closer group than the one their program usually falls under. */
export const nationalGroupByMajor: Record<string, NationalGroup> = {
  "agricultural-education": "Secondary Education",
  "automotive-engineering": "Mechanical Engineering",
  "plant-environmental-sciences": "Animal and Plant Sciences",
};
