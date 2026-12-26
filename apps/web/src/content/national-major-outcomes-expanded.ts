import {
  nationalMajorOutcomes,
  type NationalMajorOutcomeRecord,
} from "@/content/major-discovery-evidence-data";

const additionalNationalMajorOutcomes = {
  Agriculture: { category: "Agriculture", unemploymentRate: 1.395, underemploymentRate: 57.098, earlyCareerMedianWage: 56000, midCareerMedianWage: 80000, graduateDegreeShare: 22.516 },
  "Animal and Plant Sciences": { category: "Animal and Plant Sciences", unemploymentRate: 2.539, underemploymentRate: 53.538, earlyCareerMedianWage: 46600, midCareerMedianWage: 79000, graduateDegreeShare: 36.593 },
  "Environmental Studies": { category: "Environmental Studies", unemploymentRate: 6.307, underemploymentRate: 50.523, earlyCareerMedianWage: 50000, midCareerMedianWage: 80000, graduateDegreeShare: 31.946 },
  Architecture: { category: "Architecture", unemploymentRate: 6.844, underemploymentRate: 25.669, earlyCareerMedianWage: 60000, midCareerMedianWage: 91000, graduateDegreeShare: 40.838 },
  "General Engineering": { category: "General Engineering", unemploymentRate: 4.536, underemploymentRate: 31.097, earlyCareerMedianWage: 75000, midCareerMedianWage: 105000, graduateDegreeShare: 37.058 },
  "Aerospace Engineering": { category: "Aerospace Engineering", unemploymentRate: 2.176, underemploymentRate: 14.709, earlyCareerMedianWage: 85000, midCareerMedianWage: 130000, graduateDegreeShare: 45.525 },
  Biochemistry: { category: "Biochemistry", unemploymentRate: 2.685, underemploymentRate: 42.018, earlyCareerMedianWage: 52000, midCareerMedianWage: 100000, graduateDegreeShare: 71.939 },
  "Interdisciplinary Studies": { category: "Interdisciplinary Studies", unemploymentRate: 3.94, underemploymentRate: 45.232, earlyCareerMedianWage: 52000, midCareerMedianWage: 80000, graduateDegreeShare: 40.358 },
  "Nutrition Sciences": { category: "Nutrition Sciences", unemploymentRate: 4.536, underemploymentRate: 48.293, earlyCareerMedianWage: 50000, midCareerMedianWage: 70000, graduateDegreeShare: 50.561 },
  "Miscellaneous Physical Sciences": { category: "Miscellaneous Physical Sciences", unemploymentRate: 2.522, underemploymentRate: 22.538, earlyCareerMedianWage: 60000, midCareerMedianWage: 81000, graduateDegreeShare: 54.031 },
  Economics: { category: "Economics", unemploymentRate: 3.524, underemploymentRate: 33.094, earlyCareerMedianWage: 72000, midCareerMedianWage: 115000, graduateDegreeShare: 41.595 },
  "Construction Services": { category: "Construction Services", unemploymentRate: 2.184, underemploymentRate: 17.933, earlyCareerMedianWage: 75000, midCareerMedianWage: 120000, graduateDegreeShare: 12.214 },
  "Health Services": { category: "Health Services", unemploymentRate: 3.819, underemploymentRate: 45.127, earlyCareerMedianWage: 50000, midCareerMedianWage: 67000, graduateDegreeShare: 52.937 },
  "Medical Technicians": { category: "Medical Technicians", unemploymentRate: 6.236, underemploymentRate: 47.029, earlyCareerMedianWage: 62000, midCareerMedianWage: 80000, graduateDegreeShare: 24.716 },
  Nursing: { category: "Nursing", unemploymentRate: 2.147, underemploymentRate: 12.781, earlyCareerMedianWage: 70000, midCareerMedianWage: 87000, graduateDegreeShare: 30.292 },
  Pharmacy: { category: "Pharmacy", unemploymentRate: 5.616, underemploymentRate: 30.545, earlyCareerMedianWage: 40000, midCareerMedianWage: 85000, graduateDegreeShare: 67.369 },
  "Treatment Therapy": { category: "Treatment Therapy", unemploymentRate: 2.616, underemploymentRate: 39.066, earlyCareerMedianWage: 50000, midCareerMedianWage: 70000, graduateDegreeShare: 53.363 },
  "Engineering Technologies": { category: "Engineering Technologies", unemploymentRate: 1.74, underemploymentRate: 44.365, earlyCareerMedianWage: 65000, midCareerMedianWage: 104000, graduateDegreeShare: 27.941 },
  "Miscellaneous Technologies": { category: "Miscellaneous Technologies", unemploymentRate: 3.597, underemploymentRate: 49.028, earlyCareerMedianWage: 54000, midCareerMedianWage: 96000, graduateDegreeShare: 19.517 },
  "Secondary Education": { category: "Secondary Education", unemploymentRate: 2.1, underemploymentRate: 21.7, earlyCareerMedianWage: 45300, midCareerMedianWage: 62000, graduateDegreeShare: 52.7 },
  Psychology: { category: "Psychology", unemploymentRate: 5, underemploymentRate: 48.3, earlyCareerMedianWage: 45000, midCareerMedianWage: 72000, graduateDegreeShare: 51.9 },
  Geography: { category: "Geography", unemploymentRate: 1.6, underemploymentRate: 43, earlyCareerMedianWage: 50000, midCareerMedianWage: 88000, graduateDegreeShare: 34.7 },
  "General Business": { category: "General Business", unemploymentRate: 4.3, underemploymentRate: 50.4, earlyCareerMedianWage: 60000, midCareerMedianWage: 90000, graduateDegreeShare: 25.3 },
} as const satisfies Record<string, NationalMajorOutcomeRecord>;

export const expandedNationalMajorOutcomes: Record<string, NationalMajorOutcomeRecord> = {
  ...nationalMajorOutcomes,
  ...additionalNationalMajorOutcomes,
};
