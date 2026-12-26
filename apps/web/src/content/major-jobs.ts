/**
 * Jobs a major can lead to. Each links to its page on My Next Move, the U.S. Department of Labor's site for students,
 * which says what the job is, what it pays and what it takes.
 */
export interface Job {
  title: string;
  /** Occupation code, for the link. Left out where there's no page for exactly this job. */
  code?: string;
}

export const jobs = {
  actuary: { title: "Actuary", code: "15-2011.00" },
  aerospace: { title: "Aerospace engineer", code: "17-2011.00" },
  agEngineer: { title: "Agricultural engineer", code: "17-2021.00" },
  agTeacher: { title: "High school ag teacher", code: "25-2032.00" },
  aiResearcher: { title: "AI researcher", code: "15-1221.00" },
  animalScientist: { title: "Animal scientist", code: "19-1011.00" },
  architect: { title: "Architect", code: "17-1011.00" },
  astronomer: { title: "Astronomer", code: "19-2011.00" },
  athleticTrainer: { title: "Athletic trainer", code: "29-9091.00" },
  automotive: { title: "Automotive engineer", code: "17-2141.02" },
  biochemist: { title: "Biochemist", code: "19-1021.00" },
  bioinformatics: { title: "Bioinformatics scientist", code: "19-1029.01" },
  biomedical: { title: "Biomedical engineer", code: "17-2031.00" },
  bioTech: { title: "Lab technician", code: "19-4021.00" },
  cartographer: { title: "Mapmaker", code: "17-1021.00" },
  chemicalEngineer: { title: "Chemical engineer", code: "17-2041.00" },
  chemist: { title: "Chemist", code: "19-2031.00" },
  civil: { title: "Civil engineer", code: "17-2051.00" },
  climatePolicy: { title: "Climate policy analyst", code: "19-2041.01" },
  clinicalData: { title: "Clinical data manager", code: "15-2051.02" },
  clinicalResearch: { title: "Clinical research coordinator", code: "11-9121.01" },
  conservation: { title: "Conservation scientist", code: "19-1031.00" },
  constructionManager: { title: "Construction manager", code: "11-9021.00" },
  costEstimator: { title: "Cost estimator", code: "13-1051.00" },
  counselor: { title: "Mental health counselor", code: "21-1014.00" },
  cropBuyer: { title: "Farm products buyer", code: "13-1021.00" },
  database: { title: "Database administrator", code: "15-1242.00" },
  dataScientist: { title: "Data scientist", code: "15-2051.00" },
  dentalHygienist: { title: "Dental hygienist", code: "29-1292.00" },
  dentist: { title: "Dentist", code: "29-1021.00" },
  dietitian: { title: "Dietitian", code: "29-1031.00" },
  doctor: { title: "Doctor", code: "29-1215.00" },
  economist: { title: "Economist", code: "19-3011.00" },
  electrical: { title: "Electrical engineer", code: "17-2071.00" },
  electronics: { title: "Electronics engineer", code: "17-2072.00" },
  environmentalEngineer: { title: "Environmental engineer", code: "17-2081.00" },
  environmentalScientist: { title: "Environmental scientist", code: "19-2041.00" },
  epidemiologist: { title: "Epidemiologist", code: "19-1041.00" },
  exercisePhysiologist: { title: "Exercise physiologist", code: "29-1128.00" },
  extension: { title: "Extension agent", code: "25-9021.00" },
  farmManager: { title: "Farm manager", code: "11-9013.00" },
  financialAnalyst: { title: "Financial analyst", code: "13-2051.00" },
  foodScientist: { title: "Food scientist", code: "19-1012.00" },
  forensic: { title: "Forensic scientist", code: "19-4092.00" },
  forester: { title: "Forester", code: "19-1032.00" },
  gameDesigner: { title: "Video game designer", code: "15-1255.01" },
  geneticCounselor: { title: "Genetic counselor", code: "29-9092.00" },
  geneticist: { title: "Geneticist", code: "19-1029.03" },
  geologist: { title: "Geologist", code: "19-2042.00" },
  gis: { title: "Map software (GIS) specialist", code: "15-1299.02" },
  greenhouse: { title: "Greenhouse manager", code: "11-9013.00" },
  grounds: { title: "Golf course or sports field manager", code: "37-1012.00" },
  hardware: { title: "Computer hardware engineer", code: "17-2061.00" },
  healthEducator: { title: "Health educator", code: "21-1091.00" },
  healthInformatics: { title: "Health informatics specialist", code: "15-1211.01" },
  heartTech: { title: "Heart and blood vessel technologist", code: "29-2031.00" },
  hospitalManager: { title: "Hospital or clinic manager", code: "11-9111.00" },
  hydrologist: { title: "Hydrologist", code: "19-2043.00" },
  industrial: { title: "Industrial engineer", code: "17-2112.00" },
  industrialDesigner: { title: "Industrial designer", code: "27-1021.00" },
  itProjects: { title: "IT project manager", code: "15-1299.09" },
  labScientist: { title: "Medical lab scientist", code: "29-2011.00" },
  landscapeArchitect: { title: "Landscape architect", code: "17-1012.00" },
  logistician: { title: "Supply chain manager", code: "13-1081.00" },
  managementAnalyst: { title: "Management consultant", code: "13-1111.00" },
  marketResearch: { title: "Market research analyst", code: "13-1161.00" },
  materials: { title: "Materials engineer", code: "17-2131.00" },
  materialsScientist: { title: "Materials scientist", code: "19-2032.00" },
  mathTeacher: { title: "High school math teacher", code: "25-2031.00" },
  mechanical: { title: "Mechanical engineer", code: "17-2141.00" },
  medicalScientist: { title: "Medical researcher", code: "19-1042.00" },
  meteorologist: { title: "Meteorologist", code: "19-2021.00" },
  microbiologist: { title: "Microbiologist", code: "19-1022.00" },
  mriTech: { title: "MRI technologist", code: "29-2035.00" },
  nanosystems: { title: "Nanosystems engineer", code: "17-2199.09" },
  neurologist: { title: "Neurologist", code: "29-1217.00" },
  nuclearTech: { title: "Nuclear medicine technologist", code: "29-2033.00" },
  nurse: { title: "Registered nurse", code: "29-1141.00" },
  nursePractitioner: { title: "Nurse practitioner", code: "29-1171.00" },
  occupationalTherapist: { title: "Occupational therapist", code: "29-1122.00" },
  operations: { title: "Operations research analyst", code: "15-2031.00" },
  packaging: { title: "Packaging engineer" },
  parkNaturalist: { title: "Park naturalist", code: "19-1031.03" },
  pharmacist: { title: "Pharmacist", code: "29-1051.00" },
  photonics: { title: "Photonics engineer", code: "17-2199.07" },
  physicalTherapist: { title: "Physical therapist", code: "29-1123.00" },
  physicianAssistant: { title: "Physician assistant", code: "29-1071.00" },
  physicist: { title: "Physicist", code: "19-2012.00" },
  physicsTeacher: { title: "High school science teacher", code: "25-2031.00" },
  prosthetist: { title: "Prosthetist", code: "29-2091.00" },
  psychologist: { title: "Psychologist", code: "19-3033.00" },
  qualityControl: { title: "Quality control analyst", code: "19-4099.01" },
  radiationTherapist: { title: "Radiation therapist", code: "29-1124.00" },
  radiographer: { title: "X-ray technologist", code: "29-2034.00" },
  regulatory: { title: "Regulatory affairs specialist", code: "13-1041.07" },
  riskAnalyst: { title: "Risk analyst", code: "13-2054.00" },
  robotics: { title: "Robotics engineer", code: "17-2199.08" },
  salesEngineer: { title: "Sales engineer", code: "41-9031.00" },
  security: { title: "Cybersecurity analyst", code: "15-1212.00" },
  software: { title: "Software developer", code: "15-1252.00" },
  soilPlant: { title: "Plant or soil scientist", code: "19-1013.00" },
  sonographer: { title: "Ultrasound technologist", code: "29-2032.00" },
  statistician: { title: "Statistician", code: "15-2041.00" },
  sustainability: { title: "Sustainability specialist", code: "13-1199.05" },
  systemsAnalyst: { title: "Systems analyst", code: "15-1211.00" },
  transportation: { title: "Transportation engineer", code: "17-2051.01" },
  urbanPlanner: { title: "City planner", code: "19-3051.00" },
  vet: { title: "Veterinarian", code: "29-1131.00" },
  vetTech: { title: "Vet tech", code: "29-2056.00" },
  water: { title: "Water engineer", code: "17-2051.02" },
  webDesigner: { title: "Web designer", code: "15-1255.00" },
  wildlife: { title: "Wildlife biologist", code: "19-1023.00" },
} satisfies Record<string, Job>;

export type JobId = keyof typeof jobs;

export const jobUrl = (job: Job) => (job.code ? `https://www.mynextmove.org/profile/summary/${job.code}` : undefined);

/**
 * Jobs that usually take a master's or a doctorate after a bachelor's degree. From the "typical entry-level education"
 * the U.S. Bureau of Labor Statistics gives each job (bls.gov/ooh/occupation-finder.htm, read December 26, 2026), plus:
 * geneticist and postsecondary teacher (O*NET job zone 5, "most of these occupations require graduate school"),
 * and dietitian, which has needed a graduate degree since January 1, 2024 (cdrnet.org/GraduateDegree).
 */
const moreSchool = new Set([
  "AI researcher", "Astronomer", "Athletic trainer", "Biochemist", "City planner", "Dentist", "Dietitian", "Dietitian or nutritionist", "Doctor", "Economist",
  "Education administrator", "Epidemiologist", "Geneticist", "Genetic counselor", "Medical researcher", "Mental health counselor", "Neurologist", "Nurse practitioner",
  "Occupational therapist", "Pharmacist", "Physical therapist", "Physician", "Physician assistant", "Physicist", "Postsecondary teacher", "Prosthetist", "Psychologist",
  "Statistician", "Veterinarian",
]);

/** What a job takes on top of this major, said beside it so nobody thinks the degree alone gets them there. */
export function jobNeeds(title: string, program: string): string | undefined {
  if (title === "Registered nurse") return program === "nursing" ? undefined : "nursing degree";
  // The PharmD is the degree that makes you a pharmacist.
  if (title === "Pharmacist" && program === "pharmacy") return undefined;
  return moreSchool.has(title) ? "more school" : undefined;
}
