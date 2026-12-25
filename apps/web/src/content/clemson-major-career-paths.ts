export type ClemsonCareerFieldMatch = "direct-field" | "closest-field" | "blended-field";

export interface ClemsonObservedPosition {
  title: string;
  censusSocCode: string;
  socCode: string;
  taskSummary: string;
  preparation: string;
  unweightedSample: number;
  profileUrl?: string;
}

export interface ClemsonMajorCareerPath {
  censusFieldCodes: readonly string[];
  censusFieldLabel: string;
  fieldMatch: ClemsonCareerFieldMatch;
  unweightedSample: number;
  positions: readonly [ClemsonObservedPosition, ClemsonObservedPosition, ClemsonObservedPosition];
  careerPreparationSummary: string;
  relatedMajorIds: readonly [string, string, string];
}

type PositionDefinition = Omit<ClemsonObservedPosition, "unweightedSample">;

const position = (
  title: string,
  censusSocCode: string,
  socCode: string,
  taskSummary: string,
  preparation: string,
  profileUrl?: string,
): PositionDefinition => ({ title, censusSocCode, socCode, taskSummary, preparation, profileUrl });

const observed = (definition: PositionDefinition, unweightedSample: number): ClemsonObservedPosition => ({
  ...definition,
  unweightedSample,
});

const roles = {
  agriculturalManager: position("Farmer or agricultural manager", "119013", "11-9013.00", "Runs farms or other agricultural operations.", "Experience often expected"),
  manufacturingSales: position("Wholesale or manufacturing sales representative", "414010", "41-4012.00", "Sells products or technical services to businesses.", "Bachelor's varies", "https://www.bls.gov/ooh/sales/wholesale-and-manufacturing-sales-representatives.htm"),
  retailSupervisor: position("Retail sales supervisor", "411011", "41-1011.00", "Supervises store teams and daily sales work.", "Experience often expected"),
  highSchoolTeacher: position("High school teacher", "252030", "25-2031.00", "Teaches subject courses in high school.", "Bachelor's plus state licensure"),
  middleSchoolTeacher: position("Middle school teacher", "252020", "25-2022.00", "Teaches core subjects in middle school.", "Bachelor's plus state licensure"),
  educationAdministrator: position("Education administrator", "119030", "11-9039.00", "Leads school programs and student services.", "Graduate study and experience often expected", "https://www.bls.gov/ooh/management/postsecondary-education-administrators.htm"),
  veterinarian: position("Veterinarian", "291131", "29-1131.00", "Treats illnesses and injuries in animals.", "Doctoral degree plus licensure"),
  veterinaryTechnician: position("Veterinary technologist or technician", "292056", "29-2056.00", "Supports animal exams and treatment.", "Separate credential path typical"),
  dietitian: position("Dietitian or nutritionist", "291031", "29-1031.00", "Plans nutrition care and explains food choices.", "Graduate study and credentialing common"),
  foodScientist: position("Agricultural or food scientist", "191010", "19-1012.00", "Studies how food is made and kept safe.", "Bachelor's typical", "https://www.bls.gov/ooh/life-physical-and-social-science/agricultural-and-food-scientists.htm"),
  registeredNurse: position("Registered nurse", "291141", "29-1141.00", "Cares for patients and coordinates treatment.", "Approved nursing education plus licensure"),
  industrialEngineer: position("Industrial engineer", "172110", "17-2112.00", "Improves how products and workplaces operate.", "Bachelor's typical"),
  mechanicalEngineer: position("Mechanical engineer", "172141", "17-2141.00", "Designs and tests machines or thermal systems.", "Bachelor's typical"),
  logistician: position("Logistician", "131081", "13-1081.00", "Keeps supplies and deliveries moving.", "Bachelor's typical"),
  biologicalScientist: position("Biological scientist", "191020", "19-1029.00", "Studies living systems in the lab.", "Bachelor's typical", "https://www.bls.gov/ooh/life-physical-and-social-science/biochemists-and-biophysicists.htm"),
  environmentalScientist: position("Environmental scientist", "192041", "19-2041.00", "Investigates environmental risks.", "Bachelor's typical"),
  conservationScientist: position("Conservation scientist", "191030", "19-1031.00", "Manages forests and other natural resources.", "Bachelor's typical", "https://www.bls.gov/ooh/life-physical-and-social-science/conservation-scientists.htm"),
  forester: position("Forester", "191030", "19-1032.00", "Plans for the long-term health of forests.", "Bachelor's typical", "https://www.bls.gov/ooh/life-physical-and-social-science/conservation-scientists.htm"),
  animalCaretaker: position("Animal caretaker", "392021", "39-2021.00", "Provides daily care for animals.", "Different entry credentials common"),
  architect: position("Architect", "171011", "17-1011.00", "Designs buildings and construction plans.", "Professional degree and licensure path"),
  projectManager: position("Project management specialist", "131082", "13-1082.00", "Keeps projects on schedule and within budget.", "Bachelor's typical; experience valued"),
  landscapeArchitect: position("Landscape architect", "171012", "17-1012.00", "Plans outdoor spaces and land use.", "Professional degree and licensure path"),
  constructionManager: position("Construction manager", "119021", "11-9021.00", "Coordinates construction crews and schedules.", "Bachelor's typical; experience valued"),
  civilEngineer: position("Civil engineer", "172051", "17-2051.00", "Designs infrastructure people use every day.", "Bachelor's typical; licensure later"),
  costEstimator: position("Cost estimator", "131051", "13-1051.00", "Estimates a project’s cost and timeline.", "Bachelor's typical"),
  softwareDeveloper: position("Software developer", "151252", "15-1252.00", "Builds and improves software systems.", "Bachelor's typical"),
  physician: position("Physician", "291210", "29-1229.00", "Diagnoses and treats illness.", "Doctoral degree with residency and licensure", "https://www.bls.gov/ooh/healthcare/physicians-and-surgeons.htm"),
  physicalScientist: position("Physical scientist", "192099", "19-2099.00", "Investigates physical systems through research.", "Advanced study common", "https://www.bls.gov/oes/2023/may/oes192099.htm"),
  chemicalEngineer: position("Chemical engineer", "172041", "17-2041.00", "Designs safe ways to transform materials.", "Bachelor's typical"),
  computerProgrammer: position("Computer programmer", "151251", "15-1251.00", "Writes and tests software code.", "Bachelor's typical"),
  systemsAnalyst: position("Computer systems analyst", "151211", "15-1211.00", "Improves an organization’s computer systems.", "Bachelor's typical"),
  computerOccupation: position("Computer occupation, other", "151299", "15-1299.00", "IT and computing work that doesn’t fit a standard job title.", "Bachelor's typical", "https://www.bls.gov/oes/2023/may/oes151299.htm"),
  computerSupport: position("Computer support specialist", "151230", "15-1232.00", "Diagnoses technical problems for users.", "Certifications or college study common", "https://www.bls.gov/ooh/computer-and-information-technology/computer-support-specialists.htm"),
  electricalEngineer: position("Electrical or electronics engineer", "172070", "17-2071.00", "Designs electrical or electronic systems.", "Bachelor's typical", "https://www.bls.gov/ooh/architecture-and-engineering/electrical-and-electronics-engineers.htm"),
  environmentalEngineer: position("Environmental engineer", "172081", "17-2081.00", "Protects water and reduces harmful waste.", "Bachelor's typical"),
  managementAnalyst: position("Management analyst", "131111", "13-1111.00", "Recommends better ways for organizations to work.", "Bachelor's typical; experience valued"),
  materialsEngineer: position("Materials engineer", "172131", "17-2131.00", "Develops materials and tests how they behave.", "Bachelor's typical"),
  chemistOrMaterialsScientist: position("Chemist or materials scientist", "192030", "19-2031.00", "Studies substances and how materials behave.", "Bachelor's typical", "https://www.bls.gov/ooh/life-physical-and-social-science/chemists-and-materials-scientists.htm"),
  pharmacist: position("Pharmacist", "291051", "29-1051.00", "Prepares medications and advises patients.", "Doctoral degree plus licensure"),
  clinicalLabTechnologist: position("Clinical laboratory technologist", "292010", "29-2011.00", "Tests samples used to diagnose disease.", "Bachelor's plus certification or licensure varies", "https://www.bls.gov/ooh/healthcare/clinical-laboratory-technologists-and-technicians.htm"),
  postsecondaryTeacher: position("Postsecondary teacher", "251000", "25-1059.00", "Teaches college courses and conducts research.", "Graduate study common", "https://www.bls.gov/ooh/education-training-and-library/postsecondary-teachers.htm"),
  physicalTherapist: position("Physical therapist", "291123", "29-1123.00", "Helps patients restore movement.", "Doctoral degree plus licensure"),
  occupationalTherapist: position("Occupational therapist", "291122", "29-1122.00", "Helps people regain everyday skills.", "Master's degree plus licensure"),
  healthServicesManager: position("Medical and health services manager", "119111", "11-9111.00", "Directs health programs and staff.", "Bachelor's typical; experience valued"),
  nursingAssistant: position("Nursing assistant", "311131", "31-1131.00", "Supports daily patient care.", "Shorter state credential path typical"),
} as const;

type FieldDefinition = Omit<ClemsonMajorCareerPath, "relatedMajorIds">;

const fields = {
  agricultureProduction: {
    censusFieldCodes: ["1101"], censusFieldLabel: "Agriculture Production and Management", fieldMatch: "closest-field", unweightedSample: 2447,
    positions: [observed(roles.agriculturalManager, 379), observed(roles.manufacturingSales, 102), observed(roles.retailSupervisor, 48)],
    careerPreparationSummary: "Agricultural management and sales can begin with a bachelor’s degree. Supervisory roles usually build on work experience.",
  },
  secondaryEducation: {
    censusFieldCodes: ["2309"], censusFieldLabel: "Secondary Teacher Education", fieldMatch: "closest-field", unweightedSample: 1743,
    positions: [observed(roles.highSchoolTeacher, 580), observed(roles.middleSchoolTeacher, 485), observed(roles.educationAdministrator, 54)],
    careerPreparationSummary: "Classroom teaching usually starts with a bachelor’s degree and state licensure. Education administrators generally add experience and often graduate study.",
  },
  animalScience: {
    censusFieldCodes: ["1103"], censusFieldLabel: "Animal Sciences", fieldMatch: "direct-field", unweightedSample: 3299,
    positions: [observed(roles.veterinarian, 470), observed(roles.veterinaryTechnician, 203), observed(roles.agriculturalManager, 223)],
    careerPreparationSummary: "Agricultural management can begin with a bachelor’s degree. Veterinarians need doctoral training and licensure, while veterinary technicians follow a separate credential path.",
  },
  foodAndNutrition: {
    censusFieldCodes: ["4002", "1104"], censusFieldLabel: "Nutrition Sciences + Food Science", fieldMatch: "blended-field", unweightedSample: 3230,
    positions: [observed(roles.dietitian, 612), observed(roles.foodScientist, 93), observed(roles.registeredNurse, 93)],
    careerPreparationSummary: "Food science can begin with a bachelor’s degree. Dietetics and nursing add supervised clinical preparation plus a credential or license.",
  },
  packaging: {
    censusFieldCodes: ["2503", "6204"], censusFieldLabel: "Industrial Production Technologies + Operations and Logistics", fieldMatch: "blended-field", unweightedSample: 3395,
    positions: [observed(roles.industrialEngineer, 49), observed(roles.mechanicalEngineer, 31), observed(roles.logistician, 157)],
    careerPreparationSummary: "These paths commonly begin with a bachelor’s degree. Project and operations responsibility usually grows with experience.",
  },
  naturalResources: {
    censusFieldCodes: ["1303"], censusFieldLabel: "Natural Resources Management", fieldMatch: "direct-field", unweightedSample: 2309,
    positions: [observed(roles.biologicalScientist, 146), observed(roles.environmentalScientist, 70), observed(roles.conservationScientist, 75)],
    careerPreparationSummary: "All three paths commonly begin with a bachelor’s degree. Field experience and technical credentials can matter as responsibility grows.",
  },
  forestry: {
    censusFieldCodes: ["1302", "1303"], censusFieldLabel: "Forestry + Natural Resources Management", fieldMatch: "blended-field", unweightedSample: 3013,
    positions: [observed(roles.forester, 194), observed(roles.biologicalScientist, 146), observed(roles.environmentalScientist, 70)],
    careerPreparationSummary: "All three paths commonly begin with a bachelor’s degree. Seasonal fieldwork and professional credentials can help graduates move into greater responsibility.",
  },
  ecology: {
    censusFieldCodes: ["3604"], censusFieldLabel: "Ecology", fieldMatch: "closest-field", unweightedSample: 1628,
    positions: [observed(roles.biologicalScientist, 118), observed(roles.middleSchoolTeacher, 78), observed(roles.animalCaretaker, 59)],
    careerPreparationSummary: "Biological science can begin with a bachelor’s degree. Teaching requires licensure, while animal-care roles often use different entry credentials.",
  },
  plantScience: {
    censusFieldCodes: ["1105"], censusFieldLabel: "Plant Science and Agronomy", fieldMatch: "closest-field", unweightedSample: 1271,
    positions: [observed(roles.foodScientist, 159), observed(roles.agriculturalManager, 149), observed(roles.manufacturingSales, 53)],
    careerPreparationSummary: "Science and sales paths commonly begin with a bachelor’s degree. Agricultural management often builds on substantial hands-on experience.",
  },
  architecture: {
    censusFieldCodes: ["1401"], censusFieldLabel: "Architecture", fieldMatch: "direct-field", unweightedSample: 5465,
    positions: [observed(roles.architect, 1886), observed(roles.projectManager, 284), observed(roles.landscapeArchitect, 274)],
    careerPreparationSummary: "Architecture and landscape architecture follow professional degree and licensure paths. Project management responsibility usually grows with experience.",
  },
  construction: {
    censusFieldCodes: ["5601"], censusFieldLabel: "Construction Services", fieldMatch: "direct-field", unweightedSample: 2433,
    positions: [observed(roles.constructionManager, 990), observed(roles.civilEngineer, 230), observed(roles.costEstimator, 151)],
    careerPreparationSummary: "A bachelor’s degree is common across these paths. Construction management and estimating also reward internships and jobsite experience.",
  },
  mechanicalEngineering: {
    censusFieldCodes: ["2414"], censusFieldLabel: "Mechanical Engineering", fieldMatch: "direct-field", unweightedSample: 15322,
    positions: [observed(roles.mechanicalEngineer, 3986), observed(roles.industrialEngineer, 1130), observed(roles.softwareDeveloper, 1022)],
    careerPreparationSummary: "All three positions commonly begin with a bachelor’s degree. Internships and substantial project work can make the transition into industry smoother.",
  },
  biomedicalEngineering: {
    censusFieldCodes: ["2404"], censusFieldLabel: "Biomedical Engineering", fieldMatch: "direct-field", unweightedSample: 2284,
    positions: [observed(roles.physician, 248), observed(roles.softwareDeveloper, 203), observed(roles.industrialEngineer, 152)],
    careerPreparationSummary: "Software and industrial engineering commonly begin with a bachelor’s degree. Physicians must complete medical school and residency before licensure.",
  },
  biologicalEngineering: {
    censusFieldCodes: ["2402"], censusFieldLabel: "Biological Engineering", fieldMatch: "closest-field", unweightedSample: 1197,
    positions: [observed(roles.physician, 76), observed(roles.civilEngineer, 67), observed(roles.physicalScientist, 79)],
    careerPreparationSummary: "Engineering and some physical-science roles can begin with a bachelor’s degree. Physicians must complete medical school and residency before licensure.",
  },
  chemicalEngineering: {
    censusFieldCodes: ["2405"], censusFieldLabel: "Chemical Engineering", fieldMatch: "direct-field", unweightedSample: 5135,
    positions: [observed(roles.chemicalEngineer, 828), observed(roles.industrialEngineer, 467), observed(roles.softwareDeveloper, 278)],
    careerPreparationSummary: "All three positions commonly begin with a bachelor’s degree. Process and manufacturing roles place extra value on internships and safety experience.",
  },
  civilEngineering: {
    censusFieldCodes: ["2406"], censusFieldLabel: "Civil Engineering", fieldMatch: "direct-field", unweightedSample: 7770,
    positions: [observed(roles.civilEngineer, 3745), observed(roles.constructionManager, 733), observed(roles.projectManager, 300)],
    careerPreparationSummary: "Civil engineering and project work commonly begin with a bachelor’s degree. Licensure and construction-management responsibility usually come with experience.",
  },
  computerEngineering: {
    censusFieldCodes: ["2407"], censusFieldLabel: "Computer Engineering", fieldMatch: "direct-field", unweightedSample: 8222,
    positions: [observed(roles.softwareDeveloper, 4250), observed(roles.computerProgrammer, 206), observed(roles.systemsAnalyst, 184)],
    careerPreparationSummary: "All three positions commonly begin with a bachelor’s degree. Projects that connect software with hardware or systems can sharpen the path into work.",
  },
  informationSystems: {
    censusFieldCodes: ["2100"], censusFieldLabel: "Computer and Information Systems", fieldMatch: "direct-field", unweightedSample: 7308,
    positions: [observed(roles.softwareDeveloper, 1493), observed(roles.computerOccupation, 723), observed(roles.computerSupport, 527)],
    careerPreparationSummary: "Software and systems roles commonly begin with a bachelor’s degree. Support work may use certifications or a different entry route.",
  },
  computerScience: {
    censusFieldCodes: ["2102"], censusFieldLabel: "Computer Science", fieldMatch: "direct-field", unweightedSample: 25045,
    positions: [observed(roles.softwareDeveloper, 12604), observed(roles.computerProgrammer, 1048), observed(roles.computerOccupation, 776)],
    careerPreparationSummary: "All three positions commonly begin with a bachelor’s degree. A portfolio of working code can make the transition from coursework more concrete.",
  },
  electricalEngineering: {
    censusFieldCodes: ["2408"], censusFieldLabel: "Electrical Engineering", fieldMatch: "direct-field", unweightedSample: 11244,
    positions: [observed(roles.softwareDeveloper, 2926), observed(roles.electricalEngineer, 2217), observed(roles.civilEngineer, 342)],
    careerPreparationSummary: "All three positions commonly begin with a bachelor’s degree. Licensure may matter later for engineers who approve work for the public.",
  },
  environmentalEngineering: {
    censusFieldCodes: ["2410", "2406"], censusFieldLabel: "Environmental Engineering + Civil Engineering", fieldMatch: "blended-field", unweightedSample: 8601,
    positions: [observed(roles.civilEngineer, 163), observed(roles.environmentalEngineer, 150), observed(roles.constructionManager, 733)],
    careerPreparationSummary: "Engineering roles commonly begin with a bachelor’s degree. Licensure and construction-management responsibility usually require additional experience.",
  },
  geology: {
    censusFieldCodes: ["5004"], censusFieldLabel: "Geology and Earth Science", fieldMatch: "direct-field", unweightedSample: 1682,
    positions: [observed(roles.physicalScientist, 89), observed(roles.middleSchoolTeacher, 66), observed(roles.postsecondaryTeacher, 61)],
    careerPreparationSummary: "Physical-science roles can begin with a bachelor’s degree. School teaching requires licensure, and most postsecondary teaching requires graduate study.",
  },
  industrialEngineering: {
    censusFieldCodes: ["2412"], censusFieldLabel: "Industrial and Manufacturing Engineering", fieldMatch: "direct-field", unweightedSample: 2876,
    positions: [observed(roles.industrialEngineer, 430), observed(roles.managementAnalyst, 177), observed(roles.softwareDeveloper, 141)],
    careerPreparationSummary: "All three positions commonly begin with a bachelor’s degree. Operations experience becomes increasingly important in consulting and management work.",
  },
  materialsEngineering: {
    censusFieldCodes: ["2413", "5008"], censusFieldLabel: "Materials Engineering + Materials Science", fieldMatch: "blended-field", unweightedSample: 1087,
    positions: [observed(roles.materialsEngineer, 47), observed(roles.industrialEngineer, 46), observed(roles.softwareDeveloper, 38)],
    careerPreparationSummary: "All three positions commonly begin with a bachelor’s degree. Research-heavy materials work may favor graduate study later.",
  },
  biochemistry: {
    censusFieldCodes: ["3601"], censusFieldLabel: "Biochemical Sciences", fieldMatch: "direct-field", unweightedSample: 4784,
    positions: [observed(roles.physician, 867), observed(roles.physicalScientist, 438), observed(roles.pharmacist, 323)],
    careerPreparationSummary: "Some laboratory roles begin with a bachelor’s degree. Physicians and pharmacists require doctoral training and licensure.",
  },
  biology: {
    censusFieldCodes: ["3600"], censusFieldLabel: "Biology", fieldMatch: "direct-field", unweightedSample: 32597,
    positions: [observed(roles.physician, 4214), observed(roles.registeredNurse, 1419), observed(roles.pharmacist, 1214)],
    careerPreparationSummary: "These are licensed health paths rather than bachelor’s-only roles. Physicians and pharmacists require doctoral study, while nurses complete approved training and licensure.",
  },
  chemistry: {
    censusFieldCodes: ["5003"], censusFieldLabel: "Chemistry", fieldMatch: "direct-field", unweightedSample: 6895,
    positions: [observed(roles.chemistOrMaterialsScientist, 840), observed(roles.physicalScientist, 634), observed(roles.physician, 584)],
    careerPreparationSummary: "Laboratory roles can begin with a bachelor’s degree, though advanced study is common. Physicians must complete medical school and residency before licensure.",
  },
  dataScience: {
    censusFieldCodes: ["3702"], censusFieldLabel: "Statistics and Decision Science", fieldMatch: "closest-field", unweightedSample: 1039,
    positions: [observed(roles.softwareDeveloper, 95), observed(roles.systemsAnalyst, 74), observed(roles.managementAnalyst, 69)],
    careerPreparationSummary: "All three positions commonly begin with a bachelor’s degree. Employers often look for projects that show how you work with real data.",
  },
  genetics: {
    censusFieldCodes: ["3605", "3601"], censusFieldLabel: "Genetics + Biochemical Sciences", fieldMatch: "blended-field", unweightedSample: 5143,
    positions: [observed(roles.physicalScientist, 39), observed(roles.physician, 46), observed(roles.pharmacist, 323)],
    careerPreparationSummary: "Research roles often favor graduate study. Physicians and pharmacists require doctoral training and licensure.",
  },
  mathematics: {
    censusFieldCodes: ["3700"], censusFieldLabel: "Mathematics", fieldMatch: "direct-field", unweightedSample: 8482,
    positions: [observed(roles.softwareDeveloper, 850), observed(roles.highSchoolTeacher, 875), observed(roles.middleSchoolTeacher, 516)],
    careerPreparationSummary: "Software work commonly begins with a bachelor’s degree. Classroom teaching requires state licensure.",
  },
  microbiology: {
    censusFieldCodes: ["3606"], censusFieldLabel: "Microbiology", fieldMatch: "direct-field", unweightedSample: 1512,
    positions: [observed(roles.physician, 226), observed(roles.physicalScientist, 133), observed(roles.clinicalLabTechnologist, 94)],
    careerPreparationSummary: "Laboratory work can begin with a bachelor’s degree. Research leadership may need graduate study, while physicians require medical training and licensure.",
  },
  physics: {
    censusFieldCodes: ["5007"], censusFieldLabel: "Physics", fieldMatch: "direct-field", unweightedSample: 3414,
    positions: [observed(roles.softwareDeveloper, 458), observed(roles.physicalScientist, 302), observed(roles.postsecondaryTeacher, 250)],
    careerPreparationSummary: "Software work can begin with a bachelor’s degree. Research and postsecondary teaching commonly require graduate study.",
  },
  healthScience: {
    censusFieldCodes: ["6100"], censusFieldLabel: "General Medical and Health Services", fieldMatch: "closest-field", unweightedSample: 5822,
    positions: [observed(roles.physicalTherapist, 453), observed(roles.registeredNurse, 304), observed(roles.occupationalTherapist, 309)],
    careerPreparationSummary: "All three are licensed clinical paths. Physical therapists need a doctorate; occupational therapists usually need a master’s, while nurses need approved training plus licensure.",
  },
  nursing: {
    censusFieldCodes: ["6107"], censusFieldLabel: "Nursing", fieldMatch: "direct-field", unweightedSample: 37544,
    positions: [observed(roles.registeredNurse, 29119), observed(roles.healthServicesManager, 671), observed(roles.nursingAssistant, 311)],
    careerPreparationSummary: "Registered nursing requires approved training and licensure. Health-services management usually adds experience, while nursing assistants follow a shorter credential path.",
  },
} as const satisfies Record<string, FieldDefinition>;

export const clemsonMajorCareerPaths = {
  agribusiness: { ...fields.agricultureProduction, relatedMajorIds: ["agricultural-mechanization-business", "agricultural-education", "plant-environmental-sciences"] },
  "agricultural-education": { ...fields.secondaryEducation, relatedMajorIds: ["agribusiness", "agricultural-mechanization-business", "plant-environmental-sciences"] },
  "agricultural-mechanization-business": { ...fields.agricultureProduction, relatedMajorIds: ["agribusiness", "biosystems-engineering", "construction-science-management"] },
  "animal-veterinary-sciences": { ...fields.animalScience, relatedMajorIds: ["wildlife-fisheries-biology", "biological-sciences", "microbiology"] },
  "food-science-human-nutrition": { ...fields.foodAndNutrition, relatedMajorIds: ["biochemistry", "health-science", "microbiology"] },
  "packaging-science": { ...fields.packaging, relatedMajorIds: ["materials-science-engineering", "industrial-engineering", "food-science-human-nutrition"] },
  "environmental-natural-resources": { ...fields.naturalResources, relatedMajorIds: ["forest-resource-management", "wildlife-fisheries-biology", "plant-environmental-sciences"] },
  "forest-resource-management": { ...fields.forestry, relatedMajorIds: ["environmental-natural-resources", "wildlife-fisheries-biology", "plant-environmental-sciences"] },
  "wildlife-fisheries-biology": { ...fields.ecology, relatedMajorIds: ["environmental-natural-resources", "biological-sciences", "animal-veterinary-sciences"] },
  "plant-environmental-sciences": { ...fields.plantScience, relatedMajorIds: ["horticulture", "environmental-natural-resources", "biosystems-engineering"] },
  horticulture: { ...fields.plantScience, relatedMajorIds: ["plant-environmental-sciences", "turfgrass", "agribusiness"] },
  turfgrass: { ...fields.plantScience, relatedMajorIds: ["horticulture", "plant-environmental-sciences", "agribusiness"] },
  architecture: { ...fields.architecture, relatedMajorIds: ["landscape-architecture", "construction-science-management", "civil-engineering"] },
  "construction-science-management": { ...fields.construction, relatedMajorIds: ["civil-engineering", "architecture", "industrial-engineering"] },
  "landscape-architecture": { ...fields.architecture, relatedMajorIds: ["architecture", "environmental-natural-resources", "horticulture"] },
  "automotive-engineering": { ...fields.mechanicalEngineering, fieldMatch: "closest-field", relatedMajorIds: ["mechanical-engineering", "electrical-engineering", "industrial-engineering"] },
  bioengineering: { ...fields.biomedicalEngineering, relatedMajorIds: ["biological-sciences", "mechanical-engineering", "health-science"] },
  "biosystems-engineering": { ...fields.biologicalEngineering, relatedMajorIds: ["environmental-engineering", "agricultural-mechanization-business", "plant-environmental-sciences"] },
  "chemical-engineering": { ...fields.chemicalEngineering, relatedMajorIds: ["chemistry", "materials-science-engineering", "environmental-engineering"] },
  "civil-engineering": { ...fields.civilEngineering, relatedMajorIds: ["construction-science-management", "environmental-engineering", "architecture"] },
  "computer-engineering": { ...fields.computerEngineering, relatedMajorIds: ["electrical-engineering", "computer-science", "computer-information-systems"] },
  "computer-information-systems": { ...fields.informationSystems, relatedMajorIds: ["computer-science", "data-science", "computer-engineering"] },
  "computer-science": { ...fields.computerScience, relatedMajorIds: ["computer-information-systems", "computer-engineering", "data-science"] },
  "electrical-engineering": { ...fields.electricalEngineering, relatedMajorIds: ["computer-engineering", "physics", "mechanical-engineering"] },
  "environmental-engineering": { ...fields.environmentalEngineering, relatedMajorIds: ["civil-engineering", "biosystems-engineering", "environmental-natural-resources"] },
  geology: { ...fields.geology, relatedMajorIds: ["environmental-natural-resources", "environmental-engineering", "physics"] },
  "industrial-engineering": { ...fields.industrialEngineering, relatedMajorIds: ["packaging-science", "data-science", "mechanical-engineering"] },
  "materials-science-engineering": { ...fields.materialsEngineering, relatedMajorIds: ["chemical-engineering", "mechanical-engineering", "packaging-science"] },
  "mechanical-engineering": { ...fields.mechanicalEngineering, relatedMajorIds: ["automotive-engineering", "materials-science-engineering", "industrial-engineering"] },
  biochemistry: { ...fields.biochemistry, relatedMajorIds: ["biological-sciences", "chemistry", "genetics"] },
  "biological-sciences": { ...fields.biology, relatedMajorIds: ["genetics", "microbiology", "biochemistry"] },
  chemistry: { ...fields.chemistry, relatedMajorIds: ["biochemistry", "chemical-engineering", "materials-science-engineering"] },
  "data-science": { ...fields.dataScience, relatedMajorIds: ["computer-science", "mathematical-sciences", "computer-information-systems"] },
  genetics: { ...fields.genetics, relatedMajorIds: ["biochemistry", "biological-sciences", "microbiology"] },
  "mathematical-sciences": { ...fields.mathematics, relatedMajorIds: ["data-science", "physics", "computer-science"] },
  microbiology: { ...fields.microbiology, relatedMajorIds: ["biological-sciences", "biochemistry", "food-science-human-nutrition"] },
  physics: { ...fields.physics, relatedMajorIds: ["mathematical-sciences", "electrical-engineering", "mechanical-engineering"] },
  "health-science": { ...fields.healthScience, relatedMajorIds: ["nursing", "biological-sciences", "food-science-human-nutrition"] },
  nursing: { ...fields.nursing, relatedMajorIds: ["health-science", "biological-sciences", "food-science-human-nutrition"] },
} as const satisfies Record<string, ClemsonMajorCareerPath>;

export function getClemsonMajorCareerPath(majorId: string): ClemsonMajorCareerPath | undefined {
  return (clemsonMajorCareerPaths as Record<string, ClemsonMajorCareerPath>)[majorId];
}
