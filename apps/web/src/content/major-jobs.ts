/**
 * Jobs a major can lead to, said plainly. Each links to its page on My Next Move, the U.S. Department of Labor's
 * site for students. "get" is the usual way in, from the same place.
 */
export interface Job {
  title: string;
  line: string;
  get: string;
  /** Occupation code, for the link. Left out where there's no page for exactly this job. */
  code?: string;
}

const degree = "Usually starts with a bachelor’s degree";
const later = "Starts with a bachelor’s degree, often with a license later";
const years = "Usually a bachelor’s degree and some experience";
const masters = "Often takes a master’s degree";
const phd = "Usually takes a PhD";

export const jobs = {
  actuary: { title: "Actuary", line: "Works out how likely things are to go wrong and what they’d cost.", get: "Takes a bachelor’s degree and a series of exams", code: "15-2011.00" },
  aerospace: { title: "Aerospace engineer", line: "Designs and tests planes, rockets and satellites.", get: degree, code: "17-2011.00" },
  agEngineer: { title: "Agricultural engineer", line: "Designs machines, water systems and buildings for farms.", get: degree, code: "17-2021.00" },
  agTeacher: { title: "High school ag teacher", line: "Teaches agriculture, and often runs the school’s FFA chapter.", get: "Takes a bachelor’s degree and a state license", code: "25-2032.00" },
  aiResearcher: { title: "AI researcher", line: "Comes up with new ways for computers to learn and solve problems.", get: masters, code: "15-1221.00" },
  animalScientist: { title: "Animal scientist", line: "Studies how to feed, breed and care for animals.", get: "Often takes a graduate degree", code: "19-1011.00" },
  architect: { title: "Architect", line: "Designs buildings and the plans crews build from.", get: "Takes an architecture degree, time working under an architect and a license", code: "17-1011.00" },
  athleticTrainer: { title: "Athletic trainer", line: "Helps athletes avoid injuries and treats them when they happen.", get: "Takes a master’s degree and, in most states, a license", code: "29-9091.00" },
  automotive: { title: "Automotive engineer", line: "Designs and tests cars and the systems inside them.", get: degree, code: "17-2141.02" },
  biochemist: { title: "Biochemist", line: "Studies the chemistry inside living things.", get: phd, code: "19-1021.00" },
  biomedical: { title: "Biomedical engineer", line: "Designs medical equipment, implants and devices.", get: degree, code: "17-2031.00" },
  bioTech: { title: "Lab technician", line: "Sets up experiments and runs samples in a biology lab.", get: degree, code: "19-4021.00" },
  chemicalEngineer: { title: "Chemical engineer", line: "Turns a reaction that works in a lab into one that works in a factory.", get: degree, code: "17-2041.00" },
  chemist: { title: "Chemist", line: "Tests what things are made of and makes new ones.", get: degree, code: "19-2031.00" },
  civil: { title: "Civil engineer", line: "Designs roads, bridges, buildings and water systems.", get: later, code: "17-2051.00" },
  climatePolicy: { title: "Climate policy analyst", line: "Studies what climate rules would do and advises the people writing them.", get: masters, code: "19-2041.01" },
  conservation: { title: "Conservation scientist", line: "Helps landowners look after their soil, water and trees.", get: degree, code: "19-1031.00" },
  constructionManager: { title: "Construction manager", line: "Runs a building site: the crew, the schedule and the budget.", get: years, code: "11-9021.00" },
  costEstimator: { title: "Cost estimator", line: "Works out what a project will cost before anyone builds it.", get: degree, code: "13-1051.00" },
  cropBuyer: { title: "Farm products buyer", line: "Buys crops and livestock for food companies.", get: "Some want a bachelor’s degree, some train you", code: "13-1021.00" },
  dataScientist: { title: "Data scientist", line: "Finds patterns in data and builds models that make predictions.", get: degree, code: "15-2051.00" },
  database: { title: "Database administrator", line: "Keeps an organization’s data organized, safe and working.", get: degree, code: "15-1242.00" },
  dentist: { title: "Dentist", line: "Looks after people’s teeth and gums.", get: "Takes dental school and a license", code: "29-1021.00" },
  dietitian: { title: "Dietitian", line: "Plans what people should eat to manage their health.", get: "Takes a master’s degree, supervised practice and an exam", code: "29-1031.00" },
  doctor: { title: "Doctor", line: "Works out what’s wrong with patients and treats them.", get: "Takes medical school, a residency and a license", code: "29-1215.00" },
  economist: { title: "Economist", line: "Studies how people and businesses spend, and what happens next.", get: masters, code: "19-3011.00" },
  electrical: { title: "Electrical engineer", line: "Designs power systems, motors and electrical equipment.", get: degree, code: "17-2071.00" },
  electronics: { title: "Electronics engineer", line: "Designs circuits for phones, radios and other devices.", get: degree, code: "17-2072.00" },
  environmentalEngineer: { title: "Environmental engineer", line: "Designs ways to clean up water, air and land.", get: degree, code: "17-2081.00" },
  environmentalScientist: { title: "Environmental scientist", line: "Tests air, water and soil, and works out how to protect them.", get: degree, code: "19-2041.00" },
  epidemiologist: { title: "Epidemiologist", line: "Tracks how diseases spread and why.", get: "Takes a master’s degree", code: "19-1041.00" },
  exercisePhysiologist: { title: "Exercise physiologist", line: "Plans exercise that helps people recover and stay healthy.", get: degree, code: "29-1128.00" },
  extension: { title: "Extension agent", line: "Teaches farmers and families what the latest research says.", get: "Often takes a master’s degree", code: "25-9021.00" },
  farmManager: { title: "Farm manager", line: "Plans the crops or animals, the money and the crew.", get: "Mostly takes experience. A degree helps", code: "11-9013.00" },
  financialAnalyst: { title: "Financial analyst", line: "Studies companies and markets to help people invest.", get: degree, code: "13-2051.00" },
  foodScientist: { title: "Food scientist", line: "Makes new foods and keeps the ones we eat safe.", get: degree, code: "19-1012.00" },
  forensic: { title: "Forensic scientist", line: "Tests evidence from crime scenes.", get: degree, code: "19-4092.00" },
  forester: { title: "Forester", line: "Looks after forests: what to plant, cut and protect.", get: degree, code: "19-1032.00" },
  geneticCounselor: { title: "Genetic counselor", line: "Helps families understand conditions that can be inherited.", get: "Takes a master’s degree and, in many states, a license", code: "29-9092.00" },
  geneticist: { title: "Geneticist", line: "Studies how genes work and how they’re passed on.", get: phd, code: "19-1029.03" },
  geologist: { title: "Geologist", line: "Studies rocks, land and what’s under it.", get: degree, code: "19-2042.00" },
  greenhouse: { title: "Greenhouse manager", line: "Runs the place that grows plants to sell.", get: "Mostly takes experience. A degree helps", code: "11-9013.00" },
  grounds: { title: "Golf course or sports field manager", line: "Keeps the grass playable and leads the crew that does it.", get: "Takes experience. Many have a turf degree", code: "37-1012.00" },
  hardware: { title: "Computer hardware engineer", line: "Designs chips, circuit boards and the machines they go in.", get: degree, code: "17-2061.00" },
  healthEducator: { title: "Health educator", line: "Runs programs that help a community stay healthy.", get: degree, code: "21-1091.00" },
  hospitalManager: { title: "Hospital or clinic manager", line: "Runs a department, clinic or hospital behind the scenes.", get: years, code: "11-9111.00" },
  hydrologist: { title: "Hydrologist", line: "Studies where water goes, and how clean it is when it gets there.", get: degree, code: "19-2043.00" },
  industrial: { title: "Industrial engineer", line: "Finds faster, safer ways to make things and run places.", get: degree, code: "17-2112.00" },
  industrialDesigner: { title: "Industrial designer", line: "Designs products people buy and use every day.", get: degree, code: "27-1021.00" },
  itProjects: { title: "IT project manager", line: "Keeps a tech project on time and on budget.", get: years, code: "15-1299.09" },
  labScientist: { title: "Medical lab scientist", line: "Tests blood and other samples so doctors know what they’re treating.", get: "Takes a bachelor’s degree and, in some states, a license", code: "29-2011.00" },
  landscapeArchitect: { title: "Landscape architect", line: "Designs parks, campuses and other outdoor spaces.", get: "Takes a landscape architecture degree and a license", code: "17-1012.00" },
  logistician: { title: "Supply chain manager", line: "Gets products where they need to be, on time.", get: degree, code: "13-1081.00" },
  managementAnalyst: { title: "Management consultant", line: "Shows companies how to work better.", get: years, code: "13-1111.00" },
  materials: { title: "Materials engineer", line: "Picks, tests and invents what things are made of.", get: degree, code: "17-2131.00" },
  materialsScientist: { title: "Materials scientist", line: "Studies why a material behaves the way it does.", get: degree, code: "19-2032.00" },
  mathTeacher: { title: "High school math teacher", line: "Teaches math to students like you.", get: "Takes a bachelor’s degree and a state license", code: "25-2031.00" },
  mechanical: { title: "Mechanical engineer", line: "Designs and tests machines and anything that moves.", get: degree, code: "17-2141.00" },
  medicalScientist: { title: "Medical researcher", line: "Studies diseases and tests new treatments.", get: phd, code: "19-1042.00" },
  meteorologist: { title: "Meteorologist", line: "Forecasts the weather and warns people when it’s dangerous.", get: degree, code: "19-2021.00" },
  microbiologist: { title: "Microbiologist", line: "Studies bacteria, viruses and other things too small to see.", get: degree, code: "19-1022.00" },
  nanosystems: { title: "Nanosystems engineer", line: "Builds materials and devices close to the size of atoms.", get: "Often takes a graduate degree", code: "17-2199.09" },
  nurse: { title: "Registered nurse", line: "Cares for patients and keeps their treatment on track.", get: "Takes a nursing degree and a license", code: "29-1141.00" },
  nursePractitioner: { title: "Nurse practitioner", line: "Examines patients, finds what’s wrong and can prescribe medicine.", get: "Takes a graduate nursing degree and a license", code: "29-1171.00" },
  occupationalTherapist: { title: "Occupational therapist", line: "Helps people get back to everyday things after an injury or illness.", get: "Takes a master’s degree and a license", code: "29-1122.00" },
  operations: { title: "Operations research analyst", line: "Uses math to help organizations make hard decisions.", get: degree, code: "15-2031.00" },
  packaging: { title: "Packaging engineer", line: "Designs packages that protect what’s inside and waste less.", get: degree },
  parkNaturalist: { title: "Park naturalist", line: "Leads walks and teaches visitors about the park.", get: degree, code: "19-1031.03" },
  pharmacist: { title: "Pharmacist", line: "Prepares medicine and makes sure it’s safe for you.", get: "Takes pharmacy school and a license", code: "29-1051.00" },
  photonics: { title: "Photonics engineer", line: "Builds things that use light, like lasers and fiber optics.", get: "Usually a bachelor’s degree, and often a master’s", code: "17-2199.07" },
  physicalTherapist: { title: "Physical therapist", line: "Helps people move again after an injury.", get: "Takes a doctoral degree and a license", code: "29-1123.00" },
  physicianAssistant: { title: "Physician assistant", line: "Examines and treats patients alongside doctors.", get: "Takes a master’s degree and a license", code: "29-1071.00" },
  physicist: { title: "Physicist", line: "Runs experiments and builds theories about how the universe works.", get: phd, code: "19-2012.00" },
  physicsTeacher: { title: "High school science teacher", line: "Teaches science to students like you.", get: "Takes a bachelor’s degree and a state license", code: "25-2031.00" },
  prosthetist: { title: "Prosthetist", line: "Designs and fits artificial limbs.", get: "Takes a master’s degree and a residency", code: "29-2091.00" },
  qualityControl: { title: "Quality control analyst", line: "Tests products to make sure they’re safe and made right.", get: degree, code: "19-4099.01" },
  riskAnalyst: { title: "Risk analyst", line: "Spots what could cost a company money before it does.", get: degree, code: "13-2054.00" },
  robotics: { title: "Robotics engineer", line: "Designs, builds and programs robots.", get: degree, code: "17-2199.08" },
  security: { title: "Cybersecurity analyst", line: "Keeps hackers out and works out what happened when they get in.", get: degree, code: "15-1212.00" },
  software: { title: "Software developer", line: "Builds apps, games, websites and the systems behind them.", get: degree, code: "15-1252.00" },
  soilPlant: { title: "Plant or soil scientist", line: "Works out how to grow healthier plants in better soil.", get: degree, code: "19-1013.00" },
  statistician: { title: "Statistician", line: "Designs studies and works out what the numbers really say.", get: "Usually takes a master’s degree", code: "15-2041.00" },
  sustainability: { title: "Sustainability specialist", line: "Helps a company or city cut waste and use less energy.", get: degree, code: "13-1199.05" },
  systemsAnalyst: { title: "Systems analyst", line: "Works out what software a company needs and makes it work.", get: degree, code: "15-1211.00" },
  transportation: { title: "Transportation engineer", line: "Plans roads, signals and transit so people get around safely.", get: later, code: "17-2051.01" },
  urbanPlanner: { title: "City planner", line: "Decides how a town should grow and where things should go.", get: "Usually takes a master’s degree", code: "19-3051.00" },
  vet: { title: "Veterinarian", line: "Treats sick and injured animals.", get: "Takes vet school and a license", code: "29-1131.00" },
  vetTech: { title: "Vet tech", line: "Helps the vet with exams, tests and surgery.", get: "Takes a vet tech program, which this degree doesn’t replace", code: "29-2056.00" },
  water: { title: "Water engineer", line: "Designs the systems that bring clean water in and take dirty water out.", get: later, code: "17-2051.02" },
  wildlife: { title: "Wildlife biologist", line: "Studies animals in the wild and how to protect them.", get: degree, code: "19-1023.00" },
} satisfies Record<string, Job>;

export type JobId = keyof typeof jobs;

export const jobUrl = (job: Job) => (job.code ? `https://www.mynextmove.org/profile/summary/${job.code}` : undefined);
