export type EvidenceMatch =
  | "exact"
  | "closest-category"
  | "broad-field"
  | "mapped-occupation";

export type EvidenceQuality = "primary" | "secondary-limited";

export type MetricKind =
  | "major-earnings"
  | "unemployment"
  | "underemployment"
  | "graduate-degree-share"
  | "occupation-pay"
  | "occupation-outlook"
  | "degree-satisfaction"
  | "role-satisfaction";

export interface NationalMajorOutcomeRecord {
  category: string;
  unemploymentRate: number;
  underemploymentRate: number;
  earlyCareerMedianWage: number;
  midCareerMedianWage: number;
  graduateDegreeShare: number;
}

export interface RelatedPositionRecord {
  title: string;
  socCode: string;
  taskSummary: string;
  preparation: string;
}

export interface DegreeSatisfactionRecord {
  score: number;
  scale: number;
  respondentCount: number;
  sourceUrl: string;
  population: string;
  limitations: string;
}

export interface MajorNationalEvidenceRecord {
  cip6: string;
  cip4: string;
  cipStatus: "reviewed" | "candidate";
  nationalCategory: keyof typeof nationalMajorOutcomes;
  nationalMatch: Exclude<EvidenceMatch, "mapped-occupation">;
  positions: [RelatedPositionRecord, RelatedPositionRecord, RelatedPositionRecord];
  degreeSatisfaction?: DegreeSatisfactionRecord;
}

export const nationalEvidenceRelease = {
  observationYear: "2024",
  releaseDate: "2026-02-04",
  verifiedAt: "2026-08-10",
  reviewBy: "2027-03-04",
  sourceId: "nyfed-college-labor-market-2024",
} as const;

export const occupationEvidenceRelease = {
  release: "O*NET 30.3",
  verifiedAt: "2026-08-10",
  reviewBy: "2027-02-10",
  sourceId: "onet-cip-crosswalk-30-3",
} as const;

export const nationalMajorOutcomes = {
  "Information Systems & Management": {
    category: "Information Systems & Management",
    unemploymentRate: 5.979,
    underemploymentRate: 25.637,
    earlyCareerMedianWage: 67000,
    midCareerMedianWage: 100000,
    graduateDegreeShare: 27.853,
  },
  "Computer Science": {
    category: "Computer Science",
    unemploymentRate: 6.992,
    underemploymentRate: 19.127,
    earlyCareerMedianWage: 87000,
    midCareerMedianWage: 120000,
    graduateDegreeShare: 32.691,
  },
  "Chemical Engineering": {
    category: "Chemical Engineering",
    unemploymentRate: 4.711,
    underemploymentRate: 17.862,
    earlyCareerMedianWage: 85000,
    midCareerMedianWage: 135000,
    graduateDegreeShare: 48.111,
  },
  "Civil Engineering": {
    category: "Civil Engineering",
    unemploymentRate: 2.256,
    underemploymentRate: 15.567,
    earlyCareerMedianWage: 75000,
    midCareerMedianWage: 115000,
    graduateDegreeShare: 37.138,
  },
  "Computer Engineering": {
    category: "Computer Engineering",
    unemploymentRate: 7.783,
    underemploymentRate: 15.835,
    earlyCareerMedianWage: 90000,
    midCareerMedianWage: 131000,
    graduateDegreeShare: 39.432,
  },
  "Electrical Engineering": {
    category: "Electrical Engineering",
    unemploymentRate: 3.159,
    underemploymentRate: 21.106,
    earlyCareerMedianWage: 82000,
    midCareerMedianWage: 123000,
    graduateDegreeShare: 47.67,
  },
  "Industrial Engineering": {
    category: "Industrial Engineering",
    unemploymentRate: 4.151,
    underemploymentRate: 31.729,
    earlyCareerMedianWage: 83000,
    midCareerMedianWage: 100000,
    graduateDegreeShare: 40.607,
  },
  "Mechanical Engineering": {
    category: "Mechanical Engineering",
    unemploymentRate: 4.364,
    underemploymentRate: 20.088,
    earlyCareerMedianWage: 80000,
    midCareerMedianWage: 120000,
    graduateDegreeShare: 39.059,
  },
  "Miscellaneous Engineering": {
    category: "Miscellaneous Engineering",
    unemploymentRate: 3.686,
    underemploymentRate: 26.418,
    earlyCareerMedianWage: 75000,
    midCareerMedianWage: 105000,
    graduateDegreeShare: 46.305,
  },
  Biology: {
    category: "Biology",
    unemploymentRate: 4.292,
    underemploymentRate: 51.13,
    earlyCareerMedianWage: 45000,
    midCareerMedianWage: 83000,
    graduateDegreeShare: 63.983,
  },
  "Miscellaneous Biological Science": {
    category: "Miscellaneous Biological Science",
    unemploymentRate: 4.404,
    underemploymentRate: 46.851,
    earlyCareerMedianWage: 46000,
    midCareerMedianWage: 80000,
    graduateDegreeShare: 59.486,
  },
  Mathematics: {
    category: "Mathematics",
    unemploymentRate: 5.767,
    underemploymentRate: 26.225,
    earlyCareerMedianWage: 70000,
    midCareerMedianWage: 100000,
    graduateDegreeShare: 51.343,
  },
  Chemistry: {
    category: "Chemistry",
    unemploymentRate: 4.326,
    underemploymentRate: 42.827,
    earlyCareerMedianWage: 50000,
    midCareerMedianWage: 86000,
    graduateDegreeShare: 67.479,
  },
  "Earth Sciences": {
    category: "Earth Sciences",
    unemploymentRate: 3.836,
    underemploymentRate: 31.355,
    earlyCareerMedianWage: 50000,
    midCareerMedianWage: 75000,
    graduateDegreeShare: 45.557,
  },
  Physics: {
    category: "Physics",
    unemploymentRate: 6.631,
    underemploymentRate: 29.112,
    earlyCareerMedianWage: 67000,
    midCareerMedianWage: 105000,
    graduateDegreeShare: 67.255,
  },
} as const satisfies Record<string, NationalMajorOutcomeRecord>;

const position = (
  title: string,
  socCode: string,
  taskSummary: string,
  preparation: string,
): RelatedPositionRecord => ({ title, socCode, taskSummary, preparation });

export const majorNationalEvidence: Record<string, MajorNationalEvidenceRecord> = {
  "computer-science": {
    cip6: "11.0701",
    cip4: "11.07",
    cipStatus: "reviewed",
    nationalCategory: "Computer Science",
    nationalMatch: "exact",
    positions: [
      position("Software developer", "15-1252.00", "Designs, tests, and improves software systems.", "Bachelor's typical"),
      position("Data scientist", "15-2051.00", "Builds models and explains patterns in data.", "Bachelor's typical"),
      position("Information security analyst", "15-1212.00", "Protects systems and investigates security risks.", "Bachelor's typical"),
    ],
    degreeSatisfaction: {
      score: 3.2,
      scale: 5,
      respondentCount: 28,
      sourceUrl: "https://www.careerexplorer.com/degrees/computer-science-degree/satisfaction/",
      population: "Current and former computer science students surveyed by CareerExplorer.",
      limitations: "Self-selected survey; recruitment method and collection dates are not published on the result page.",
    },
  },
  "computer-information-systems": {
    cip6: "11.0101",
    cip4: "11.01",
    cipStatus: "candidate",
    nationalCategory: "Information Systems & Management",
    nationalMatch: "closest-category",
    positions: [
      position("Computer systems analyst", "15-1211.00", "Studies organizations and improves their computer systems.", "Bachelor's typical"),
      position("Database administrator", "15-1242.00", "Organizes, secures, and maintains shared data systems.", "Bachelor's typical"),
      position("IT project manager", "15-1299.09", "Coordinates technical teams, schedules, budgets, and delivery.", "Experience often expected"),
    ],
  },
  "computer-engineering": {
    cip6: "14.0901",
    cip4: "14.09",
    cipStatus: "reviewed",
    nationalCategory: "Computer Engineering",
    nationalMatch: "exact",
    positions: [
      position("Computer hardware engineer", "17-2061.00", "Designs and tests processors, boards, and devices.", "Bachelor's typical"),
      position("Electronics engineer", "17-2072.00", "Develops electronic components and communication systems.", "Bachelor's typical"),
      position("Software developer", "15-1252.00", "Builds software that controls products and systems.", "Bachelor's typical"),
    ],
  },
  "electrical-engineering": {
    cip6: "14.1001",
    cip4: "14.10",
    cipStatus: "reviewed",
    nationalCategory: "Electrical Engineering",
    nationalMatch: "exact",
    positions: [
      position("Electrical engineer", "17-2071.00", "Designs and tests electrical equipment and power systems.", "Bachelor's typical"),
      position("Electronics engineer", "17-2072.00", "Develops circuits, controls, and communication equipment.", "Bachelor's typical"),
      position("Computer hardware engineer", "17-2061.00", "Creates and evaluates computing devices and components.", "Bachelor's typical"),
    ],
  },
  "mechanical-engineering": {
    cip6: "14.1901",
    cip4: "14.19",
    cipStatus: "reviewed",
    nationalCategory: "Mechanical Engineering",
    nationalMatch: "exact",
    positions: [
      position("Mechanical engineer", "17-2141.00", "Designs, analyzes, and tests machines and thermal systems.", "Bachelor's typical"),
      position("Industrial engineer", "17-2112.00", "Improves production systems, quality, cost, and workflow.", "Bachelor's typical"),
      position("Aerospace engineer", "17-2011.00", "Develops and tests aircraft and spacecraft systems.", "Bachelor's typical"),
    ],
  },
  "civil-engineering": {
    cip6: "14.0801",
    cip4: "14.08",
    cipStatus: "reviewed",
    nationalCategory: "Civil Engineering",
    nationalMatch: "exact",
    positions: [
      position("Civil engineer", "17-2051.00", "Plans and evaluates infrastructure, sites, and structures.", "Bachelor's typical"),
      position("Transportation engineer", "17-2051.01", "Designs safer, more efficient transportation systems.", "Bachelor's typical"),
      position("Construction manager", "11-9021.00", "Coordinates construction budgets, schedules, teams, and compliance.", "Bachelor's typical"),
    ],
  },
  "chemical-engineering": {
    cip6: "14.0701",
    cip4: "14.07",
    cipStatus: "reviewed",
    nationalCategory: "Chemical Engineering",
    nationalMatch: "exact",
    positions: [
      position("Chemical engineer", "17-2041.00", "Designs processes that transform materials safely and efficiently.", "Bachelor's typical"),
      position("Materials engineer", "17-2131.00", "Develops and tests metals, polymers, ceramics, and composites.", "Bachelor's typical"),
      position("Environmental engineer", "17-2081.00", "Designs systems that reduce pollution and protect resources.", "Bachelor's typical"),
    ],
  },
  bioengineering: {
    cip6: "14.0501",
    cip4: "14.05",
    cipStatus: "reviewed",
    nationalCategory: "Miscellaneous Engineering",
    nationalMatch: "closest-category",
    positions: [
      position("Bioengineer or biomedical engineer", "17-2031.00", "Designs devices and systems for health and biology.", "Bachelor's typical"),
      position("Medical scientist", "19-1042.00", "Studies diseases, treatments, and human-health evidence.", "Advanced study common"),
      position("Quality control systems manager", "11-3051.01", "Directs testing, compliance, and manufacturing quality systems.", "Experience often expected"),
    ],
  },
  "environmental-engineering": {
    cip6: "14.1401",
    cip4: "14.14",
    cipStatus: "reviewed",
    nationalCategory: "Miscellaneous Engineering",
    nationalMatch: "closest-category",
    positions: [
      position("Environmental engineer", "17-2081.00", "Designs solutions for water, waste, pollution, and compliance.", "Bachelor's typical"),
      position("Environmental scientist", "19-2041.00", "Collects evidence and evaluates environmental risks and impacts.", "Bachelor's typical"),
      position("Hydrologist", "19-2043.00", "Studies water movement, quality, supply, and hazards.", "Bachelor's typical"),
    ],
  },
  "industrial-engineering": {
    cip6: "14.3501",
    cip4: "14.35",
    cipStatus: "reviewed",
    nationalCategory: "Industrial Engineering",
    nationalMatch: "exact",
    positions: [
      position("Industrial engineer", "17-2112.00", "Improves systems involving people, materials, information, and equipment.", "Bachelor's typical"),
      position("Operations research analyst", "15-2031.00", "Uses mathematical models to improve complex decisions.", "Bachelor's typical"),
      position("Logistician", "13-1081.00", "Coordinates supply networks, inventory, transportation, and delivery.", "Bachelor's typical"),
    ],
  },
  "materials-science-engineering": {
    cip6: "14.1801",
    cip4: "14.18",
    cipStatus: "reviewed",
    nationalCategory: "Miscellaneous Engineering",
    nationalMatch: "closest-category",
    positions: [
      position("Materials engineer", "17-2131.00", "Develops materials and evaluates how they perform.", "Bachelor's typical"),
      position("Materials scientist", "19-2032.00", "Studies material structures, properties, and possible applications.", "Bachelor's typical"),
      position("Quality control analyst", "19-4099.01", "Tests products and materials against quality standards.", "Bachelor's typical"),
    ],
  },
  "biological-sciences": {
    cip6: "26.0101",
    cip4: "26.01",
    cipStatus: "reviewed",
    nationalCategory: "Biology",
    nationalMatch: "exact",
    positions: [
      position("Biological technician", "19-4021.00", "Supports laboratory experiments and analyzes biological samples.", "Bachelor's typical"),
      position("Medical scientist", "19-1042.00", "Investigates disease, treatments, and clinical evidence.", "Advanced study common"),
      position("Environmental scientist", "19-2041.00", "Studies environmental conditions and recommends protective action.", "Bachelor's typical"),
    ],
  },
  genetics: {
    cip6: "26.0801",
    cip4: "26.08",
    cipStatus: "reviewed",
    nationalCategory: "Miscellaneous Biological Science",
    nationalMatch: "closest-category",
    positions: [
      position("Geneticist", "19-1029.03", "Studies inheritance, gene function, and biological variation.", "Advanced study common"),
      position("Medical scientist", "19-1042.00", "Researches disease mechanisms, diagnostics, and treatments.", "Advanced study common"),
      position("Biological technician", "19-4021.00", "Runs laboratory procedures and records biological evidence.", "Bachelor's typical"),
    ],
  },
  microbiology: {
    cip6: "26.0502",
    cip4: "26.05",
    cipStatus: "reviewed",
    nationalCategory: "Miscellaneous Biological Science",
    nationalMatch: "closest-category",
    positions: [
      position("Microbiologist", "19-1022.00", "Studies microorganisms and how they affect people and environments.", "Bachelor's typical"),
      position("Medical scientist", "19-1042.00", "Investigates infection, immunity, treatments, and health evidence.", "Advanced study common"),
      position("Biological technician", "19-4021.00", "Prepares samples and supports laboratory investigations.", "Bachelor's typical"),
    ],
  },
  chemistry: {
    cip6: "40.0501",
    cip4: "40.05",
    cipStatus: "reviewed",
    nationalCategory: "Chemistry",
    nationalMatch: "exact",
    positions: [
      position("Chemist", "19-2031.00", "Studies substances and develops or tests chemical products.", "Bachelor's typical"),
      position("Materials scientist", "19-2032.00", "Investigates material properties and potential uses.", "Bachelor's typical"),
      position("Forensic science technician", "19-4092.00", "Collects and analyzes evidence for investigations.", "Bachelor's typical"),
    ],
  },
  physics: {
    cip6: "40.0801",
    cip4: "40.08",
    cipStatus: "reviewed",
    nationalCategory: "Physics",
    nationalMatch: "exact",
    positions: [
      position("Physicist", "19-2012.00", "Builds theories and experiments about matter and energy.", "Advanced study common"),
      position("Data scientist", "15-2051.00", "Uses computation and models to explain complex data.", "Bachelor's typical"),
      position("Aerospace engineer", "17-2011.00", "Develops aircraft, spacecraft, and related physical systems.", "Bachelor's typical"),
    ],
  },
  geology: {
    cip6: "40.0601",
    cip4: "40.06",
    cipStatus: "reviewed",
    nationalCategory: "Earth Sciences",
    nationalMatch: "closest-category",
    positions: [
      position("Geoscientist", "19-2042.00", "Studies Earth materials, processes, resources, and hazards.", "Bachelor's typical"),
      position("Hydrologist", "19-2043.00", "Investigates water movement, availability, and quality.", "Bachelor's typical"),
      position("Environmental scientist", "19-2041.00", "Assesses environmental evidence, risks, and compliance needs.", "Bachelor's typical"),
    ],
  },
  "mathematical-sciences": {
    cip6: "27.0101",
    cip4: "27.01",
    cipStatus: "reviewed",
    nationalCategory: "Mathematics",
    nationalMatch: "exact",
    positions: [
      position("Mathematician", "15-2021.00", "Develops mathematical methods for scientific and practical problems.", "Advanced study common"),
      position("Statistician", "15-2041.00", "Designs studies and interprets data for decisions.", "Advanced study common"),
      position("Actuary", "15-2011.00", "Measures financial risk using mathematics and statistics.", "Bachelor's typical"),
    ],
  },
};

export function myNextMoveUrl(socCode: string) {
  return `https://www.mynextmove.org/profile/summary/${socCode}`;
}
