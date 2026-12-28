export interface ClemsonMajorRequirementVariant {
  label: string;
  href: string;
}

export interface ClemsonMajorRequirements {
  variants: readonly ClemsonMajorRequirementVariant[];
  officialName?: string;
  credential?: string;
}

export const clemsonMajorRequirementsRelease = {
  catalog: "2026-2027 Undergraduate Catalog",
  catalogId: "49",
  sourceUrl: "https://catalog.clemson.edu/index.php?catoid=49",
  verifiedAt: "2026-08-24",
  reviewBy: "2027-02-24",
} as const;

const catalogProgram = (programId: number) =>
  `https://catalog.clemson.edu/preview_program.php?catoid=49&poid=${programId}`;

export const clemsonMajorRequirements = {
  agribusiness: {
    variants: [
      { label: "Agribusiness, B.S.", href: catalogProgram(16694) },
    ],
  },
  "agricultural-education": {
    variants: [
      { label: "Agricultural Education: Leadership Emphasis Area, B.S.", href: catalogProgram(16695) },
      { label: "Agricultural Education: Teaching Emphasis Area, B.S.", href: catalogProgram(16696) },
    ],
  },
  "agricultural-mechanization-business": {
    variants: [
      { label: "Agricultural Mechanization and Business, B.S.", href: catalogProgram(16697) },
    ],
  },
  "animal-veterinary-sciences": {
    variants: [
      { label: "Animal and Veterinary Sciences: Animal Agribusiness Concentration, B.S.", href: catalogProgram(16698) },
      { label: "Animal and Veterinary Sciences: Equine Business Concentration, B.S.", href: catalogProgram(16699) },
      { label: "Animal and Veterinary Sciences: Preveterinary and Science Concentration, B.S.", href: catalogProgram(16700) },
    ],
  },
  "food-science-human-nutrition": {
    variants: [
      { label: "Food Science and Human Nutrition: Food Science and Technology Concentration, B.S.", href: catalogProgram(16702) },
      { label: "Food Science and Human Nutrition: Nutrition Concentration, B.S.", href: catalogProgram(16704) },
    ],
  },
  "packaging-science": {
    variants: [
      { label: "Packaging Science, B.S.", href: catalogProgram(16708) },
    ],
  },
  "environmental-natural-resources": {
    variants: [
      { label: "Environmental and Natural Resources: Conservation Biology Concentration, B.S.", href: catalogProgram(16701) },
      { label: "Environmental and Natural Resources: Natural Resource and Economic Policy Concentration, B.S.", href: catalogProgram(16609) },
      { label: "Environmental and Natural Resources: Natural Resources Management Concentration, B.S.", href: catalogProgram(16703) },
    ],
  },
  "forest-resource-management": {
    variants: [
      { label: "Forest Resource Management, B.S.", href: catalogProgram(16705) },
      { label: "Forest Resource Management: Land Surveying Emphasis Area, B.S.", href: catalogProgram(16706) },
    ],
  },
  "wildlife-fisheries-biology": {
    variants: [
      { label: "Wildlife and Fisheries Biology, B.S.", href: catalogProgram(16713) },
    ],
  },
  "plant-environmental-sciences": {
    variants: [
      { label: "Plant and Environmental Sciences: Agricultural Biotechnology Concentration, B.S.", href: catalogProgram(16709) },
      { label: "Plant and Environmental Sciences: Agronomy Concentration, B.S.", href: catalogProgram(16710) },
      { label: "Plant and Environmental Sciences: Soil and Water Science Concentration, B.S.", href: catalogProgram(16711) },
    ],
  },
  horticulture: {
    variants: [
      { label: "Horticulture, B.S.", href: catalogProgram(16707) },
    ],
  },
  turfgrass: {
    variants: [
      { label: "Turfgrass, B.S.", href: catalogProgram(16712) },
    ],
  },
  architecture: {
    variants: [
      { label: "Architecture, B.A.", href: catalogProgram(16714) },
    ],
  },
  "construction-science-management": {
    variants: [
      { label: "Construction Science and Management, B.S.", href: catalogProgram(16715) },
      { label: "Construction Science and Management: Residential Construction Concentration, B.S.", href: catalogProgram(16866) },
    ],
  },
  "landscape-architecture": {
    variants: [
      { label: "Landscape Architecture, B.L.A.", href: catalogProgram(16718) },
    ],
  },
  "automotive-engineering": {
    variants: [
      { label: "Automotive Engineering, B.S.", href: catalogProgram(16855) },
    ],
  },
  bioengineering: {
    variants: [
      { label: "Biomedical Engineering: Bioelectrical Concentration, B.S.", href: catalogProgram(16768) },
      { label: "Biomedical Engineering: Biomaterials Concentration, B.S.", href: catalogProgram(16769) },
    ],
  },
  "biosystems-engineering": {
    variants: [
      { label: "Biosystems Engineering: Bioprocess Engineering Emphasis Area, B.S.", href: catalogProgram(16770) },
      { label: "Biosystems Engineering: Ecological Engineering Emphasis Area, B.S.", href: catalogProgram(16771) },
    ],
  },
  "chemical-engineering": {
    variants: [
      { label: "Chemical Engineering, B.S.", href: catalogProgram(16772) },
    ],
  },
  "civil-engineering": {
    variants: [
      { label: "Civil Engineering, B.S.", href: catalogProgram(16773) },
    ],
  },
  "computer-engineering": {
    variants: [
      { label: "Computer Engineering, B.S.", href: catalogProgram(16774) },
    ],
  },
  "computer-information-systems": {
    variants: [
      { label: "Computer Information Systems, B.S.", href: catalogProgram(16775) },
    ],
  },
  "computer-science": {
    variants: [
      { label: "Computer Science, B.A.", href: catalogProgram(16776) },
      { label: "Computer Science, B.S.", href: catalogProgram(16777) },
    ],
  },
  "electrical-engineering": {
    variants: [
      { label: "Electrical Engineering, B.S.", href: catalogProgram(16778) },
    ],
  },
  "environmental-engineering": {
    officialName: "Environmental Engineering",
    variants: [
      { label: "Environmental Engineering, B.S.", href: catalogProgram(16779) },
    ],
  },
  geology: {
    credential: "B.S.",
    variants: [
      { label: "Geology, B.S.", href: catalogProgram(16780) },
      { label: "Geology: Environmental Science Concentration, B.S.", href: catalogProgram(16781) },
      { label: "Geology: Hydrogeology Concentration, B.S.", href: catalogProgram(16782) },
    ],
  },
  "industrial-engineering": {
    variants: [
      { label: "Industrial Engineering, B.S.", href: catalogProgram(16783) },
      { label: "Industrial Engineering: Computing Emphasis Area, B.S.", href: catalogProgram(16820) },
    ],
  },
  "materials-science-engineering": {
    variants: [
      { label: "Materials Science and Engineering, B.S.", href: catalogProgram(16784) },
    ],
  },
  "mechanical-engineering": {
    variants: [
      { label: "Mechanical Engineering, B.S.", href: catalogProgram(16785) },
    ],
  },
  biochemistry: {
    variants: [
      { label: "Biochemistry, B.S.", href: catalogProgram(16797) },
    ],
  },
  "biological-sciences": {
    variants: [
      { label: "Biological Sciences, B.A.", href: catalogProgram(16798) },
      { label: "Biological Sciences, B.S.", href: catalogProgram(16799) },
    ],
  },
  chemistry: {
    variants: [
      { label: "Chemistry, B.A.", href: catalogProgram(16800) },
      { label: "Chemistry, B.S.", href: catalogProgram(16801) },
    ],
  },
  "data-science": {
    variants: [
      { label: "Data Science, B.S.", href: catalogProgram(16860) },
    ],
  },
  genetics: {
    variants: [
      { label: "Genetics, B.S.", href: catalogProgram(16802) },
    ],
  },
  "mathematical-sciences": {
    variants: [
      { label: "Mathematical Sciences, B.A.", href: catalogProgram(16803) },
      { label: "Mathematical Sciences, B.S.", href: catalogProgram(16804) },
      { label: "Mathematical Sciences: Biology Concentration, B.S.", href: catalogProgram(16805) },
    ],
  },
  microbiology: {
    variants: [
      { label: "Microbiology, B.S.", href: catalogProgram(16806) },
      { label: "Microbiology: Biomedicine Concentration, B.S.", href: catalogProgram(16807) },
    ],
  },
  physics: {
    variants: [
      { label: "Physics, B.A.", href: catalogProgram(16808) },
      { label: "Physics, B.S.", href: catalogProgram(16809) },
      { label: "Physics: Interdisciplinary Emphasis Area, B.S.", href: catalogProgram(16811) },
    ],
  },
  "health-science": {
    variants: [
      { label: "Health Science: Health Promotion and Behavior Concentration, B.S.", href: catalogProgram(16740) },
      { label: "Health Science: Health Services Administration Concentration, B.S.", href: catalogProgram(16741) },
      { label: "Health Science: Preprofessional Health Studies, B.S.", href: catalogProgram(16742) },
    ],
  },
  nursing: {
    variants: [
      { label: "Nursing, B.S.", href: catalogProgram(16745) },
      { label: "Nursing: Accelerated Second Degree, B.S.", href: catalogProgram(16842) },
      { label: "Nursing: First Year Change of Major, B.S.", href: catalogProgram(16864) },
      { label: "Nursing: Registered Nurse B.S. Completion Program", href: catalogProgram(16746) },
      { label: "Nursing: Upper Class Change of Major and Transfer Students, B.S.", href: catalogProgram(16841) },
    ],
  },
} as const satisfies Record<string, ClemsonMajorRequirements>;
