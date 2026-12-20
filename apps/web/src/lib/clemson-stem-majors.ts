export type ClemsonStemArea = "Computing" | "Engineering" | "Life Sciences" | "Physical Sciences" | "Math & Data";

export type StemCategory = "Science" | "Technology" | "Engineering" | "Math";

export type ClemsonStemDifficulty = "Moderate" | "Demanding" | "Very demanding";

export type ClemsonStemMajor = {
  id: string;
  name: string;
  area: ClemsonStemArea;
  degreeType: string;
  college: string;
  summary: string;
  description: string;
  difficulty: ClemsonStemDifficulty;
  difficultyScore: number;
  salaryRange: string;
  salaryMidpoint: number;
  sampleClasses: string[];
  careerPaths: string[];
  tags: string[];
  links: {
    label: string;
    href: string;
  }[];
};

export type MajorResourceLink = {
  label: string;
  href: string;
  type: "official" | "career facts" | "student advice" | "study resource" | "video search";
};

export type DeepMajorGuide = {
  researchStatus: "Deep v1" | "Starter";
  oneLineReality: string;
  bottomLine: {
    recommendation: string;
    safestPath: string;
  };
  salaryMedian: string;
  salaryContext: string;
  jobOutlook: string;
  weeklyHoursRange: string;
  crunchWeekRange: string;
  hardestClasses: string[];
  bachelorJobClarity: "High" | "Medium-high" | "Medium" | "Medium-low" | "Low";
  gradSchoolPressure: "Low" | "Medium" | "Medium-high" | "High";
  satisfactionSignal: string;
  earlyCareerSignal: string;
  underemploymentSignal: string;
  mathIntensity: number;
  codingIntensity: number;
  labIntensity: number;
  projectIntensity: number;
  writingIntensity: number;
  bestForSnapshot: string;
  watchOutSnapshot: string;
  firstYearVibe: string;
  studentMisconceptions: string[];
  commonCareerPaths: string[];
  normalWeek: string[];
  crunchWeek: string[];
  difficultyByYear: {
    year: string;
    reality: string;
  }[];
  bachelorRoles: string[];
  gradSchoolRoles: string[];
  employabilityMoves: string[];
  wishIKnew: {
    repeatedAdvice: string[];
    repeatedRegrets: string[];
    repeatedMisconceptions: string[];
  };
  comparisons: {
    title: string;
    chooseThis: string;
    chooseOther: string;
    commonMistake: string;
  }[];
  prepPlan: {
    week: string;
    focus: string;
    actions: string;
  }[];
  evidence: {
    hardData: string[];
    curriculum: string[];
    anecdotal: string[];
    confidentClaims: string[];
    variesBySchool: string[];
  };
  missingInfo: string[];
  sourceLinks: MajorResourceLink[];
  bestFor: string[];
  mayStruggleIf: string[];
  firstYearReality: string;
  weeklyLoad: string;
  classTexture: string[];
  hardParts: string[];
  prepareBeforeCollege: string[];
  careerNotes: string[];
  graduateSchoolFit: string;
  commonMisconceptions: string[];
  faq: {
    question: string;
    answer: string;
  }[];
  usefulLinks: MajorResourceLink[];
  researchThemes: string[];
};

export const stemCategories: StemCategory[] = ["Science", "Technology", "Engineering", "Math"];

export function getStemCategory(major: ClemsonStemMajor): StemCategory {
  if (major.area === "Computing") return "Technology";
  if (major.area === "Engineering") return "Engineering";
  if (major.area === "Math & Data") return "Math";
  return "Science";
}

const clemsonDegree = (slug: string) => ({
  label: "Clemson degree page",
  href: `https://www.clemson.edu/degrees/${slug}`,
});

const careerExplorer = (slug: string) => ({
  label: "CareerExplorer profile",
  href: `https://www.careerexplorer.com/degrees/${slug}-degree/`,
});

const bls = {
  label: "BLS career data",
  href: "https://www.bls.gov/ooh/",
};

export const clemsonStemMajors: ClemsonStemMajor[] = [
  {
    id: "computer-science",
    name: "Computer Science",
    area: "Computing",
    degreeType: "B.S.",
    college: "College of Engineering, Computing and Applied Sciences",
    summary: "Software, algorithms, systems, AI, and the math behind modern computing.",
    description:
      "A strong fit for students who like building software, solving logic problems, and moving between theory and shipped products. Expect programming, discrete math, data structures, systems, and project-heavy work.",
    difficulty: "Very demanding",
    difficultyScore: 5,
    salaryRange: "$85k-$155k",
    salaryMidpoint: 120000,
    sampleClasses: ["CPSC 1010 Computer Science I", "CPSC 2120 Algorithms and Data Structures", "CPSC 2150 Software Development Foundations", "CPSC 3220 Operating Systems"],
    careerPaths: ["Software engineer", "AI/ML engineer", "Cybersecurity analyst", "Product engineer"],
    tags: ["coding", "math", "systems", "AI"],
    links: [clemsonDegree("computer-science"), careerExplorer("computer-science"), bls],
  },
  {
    id: "computer-information-systems",
    name: "Computer Information Systems",
    area: "Computing",
    degreeType: "B.S.",
    college: "College of Engineering, Computing and Applied Sciences",
    summary: "Technology, business systems, databases, and practical software delivery.",
    description:
      "A computing path for students who want to connect software with organizations. CIS is usually more applied than theory-heavy CS, with emphasis on systems analysis, databases, web tools, and business context.",
    difficulty: "Demanding",
    difficultyScore: 4,
    salaryRange: "$72k-$132k",
    salaryMidpoint: 102000,
    sampleClasses: ["CPSC 1010 Computer Science I", "CPSC 1020 Computer Science II", "CPSC 2150 Software Development Foundations", "MGT 2010 Principles of Management"],
    careerPaths: ["Systems analyst", "Database developer", "IT consultant", "Business intelligence analyst"],
    tags: ["business", "databases", "software", "analysis"],
    links: [clemsonDegree("computer-information-systems"), careerExplorer("computer-information-systems"), bls],
  },
  {
    id: "computer-engineering",
    name: "Computer Engineering",
    area: "Engineering",
    degreeType: "B.S.",
    college: "College of Engineering, Computing and Applied Sciences",
    summary: "The bridge between hardware, embedded systems, circuits, and software.",
    description:
      "Computer engineering is for students who want software close to the machine. The work blends programming, digital logic, electronics, embedded systems, and computer architecture.",
    difficulty: "Very demanding",
    difficultyScore: 5,
    salaryRange: "$82k-$145k",
    salaryMidpoint: 114000,
    sampleClasses: ["ECE 2010 Logic and Computing Devices", "ECE 2220 Systems Programming Concepts", "CPSC 2120 Algorithms and Data Structures", "ECE 3270 Digital Computer Design"],
    careerPaths: ["Computer hardware engineer", "Embedded software engineer", "Firmware engineer", "Robotics engineer"],
    tags: ["hardware", "software", "circuits", "embedded"],
    links: [clemsonDegree("computer-engineering"), careerExplorer("computer-engineering"), bls],
  },
  {
    id: "electrical-engineering",
    name: "Electrical Engineering",
    area: "Engineering",
    degreeType: "B.S.",
    college: "College of Engineering, Computing and Applied Sciences",
    summary: "Circuits, power, signal processing, electronics, controls, and communications.",
    description:
      "Electrical engineering is broad and math-forward. It works well for students who like physics, systems, lab work, and designing technology that moves energy or information.",
    difficulty: "Very demanding",
    difficultyScore: 5,
    salaryRange: "$78k-$138k",
    salaryMidpoint: 108000,
    sampleClasses: ["ECE 2020 Electric Circuits I", "ECE 2620 Electric Circuits Laboratory", "ECE 3110 Signals and Systems", "ECE 3300 Electronics I"],
    careerPaths: ["Electrical engineer", "Power systems engineer", "Controls engineer", "RF engineer"],
    tags: ["circuits", "signals", "power", "electronics"],
    links: [clemsonDegree("electrical-engineering"), careerExplorer("electrical-engineering"), bls],
  },
  {
    id: "mechanical-engineering",
    name: "Mechanical Engineering",
    area: "Engineering",
    degreeType: "B.S.",
    college: "College of Engineering, Computing and Applied Sciences",
    summary: "Machines, energy, manufacturing, design, robotics, and physical systems.",
    description:
      "A classic engineering major for students who enjoy designing and analyzing things that move, heat, cool, or carry force. The path leans on calculus, physics, CAD, labs, and team design.",
    difficulty: "Very demanding",
    difficultyScore: 5,
    salaryRange: "$72k-$128k",
    salaryMidpoint: 100000,
    sampleClasses: ["ME 2010 Statics and Dynamics", "ME 2040 Thermodynamics I", "ME 3050 Heat Transfer", "ME 3120 Machine Design"],
    careerPaths: ["Mechanical engineer", "Product design engineer", "Automotive engineer", "Manufacturing engineer"],
    tags: ["design", "physics", "manufacturing", "energy"],
    links: [clemsonDegree("mechanical-engineering"), careerExplorer("mechanical-engineering"), bls],
  },
  {
    id: "civil-engineering",
    name: "Civil Engineering",
    area: "Engineering",
    degreeType: "B.S.",
    college: "College of Engineering, Computing and Applied Sciences",
    summary: "Structures, transportation, water systems, construction, and infrastructure.",
    description:
      "Civil engineering is grounded in real-world systems people use every day. It fits students who like design, public impact, materials, field context, and large-scale problem solving.",
    difficulty: "Demanding",
    difficultyScore: 4,
    salaryRange: "$65k-$112k",
    salaryMidpoint: 88000,
    sampleClasses: ["CE 2010 Statics", "CE 2060 Surveying", "CE 3210 Structural Analysis", "CE 3410 Fluid Mechanics"],
    careerPaths: ["Structural engineer", "Transportation engineer", "Water resources engineer", "Construction project engineer"],
    tags: ["infrastructure", "structures", "water", "design"],
    links: [clemsonDegree("civil-engineering"), careerExplorer("civil-engineering"), bls],
  },
  {
    id: "chemical-engineering",
    name: "Chemical Engineering",
    area: "Engineering",
    degreeType: "B.S.",
    college: "College of Engineering, Computing and Applied Sciences",
    summary: "Chemistry, process design, materials, energy, biotech, and manufacturing.",
    description:
      "Chemical engineering turns chemistry and physics into scalable processes. It is a strong path for students interested in energy, pharmaceuticals, materials, sustainability, and plant-scale systems.",
    difficulty: "Very demanding",
    difficultyScore: 5,
    salaryRange: "$78k-$137k",
    salaryMidpoint: 108000,
    sampleClasses: ["CH 2230 Organic Chemistry", "ChE 2100 Material and Energy Balances", "ChE 2200 Chemical Engineering Thermodynamics", "ChE 3300 Transport Processes"],
    careerPaths: ["Process engineer", "Pharmaceutical engineer", "Energy systems engineer", "Materials process engineer"],
    tags: ["chemistry", "process", "energy", "manufacturing"],
    links: [clemsonDegree("chemical-engineering"), careerExplorer("chemical-engineering"), bls],
  },
  {
    id: "bioengineering",
    name: "Bioengineering",
    area: "Engineering",
    degreeType: "B.S.",
    college: "College of Engineering, Computing and Applied Sciences",
    summary: "Engineering design for medicine, biomaterials, devices, and human health.",
    description:
      "Bioengineering suits students who want engineering plus biology. It can lead toward medical devices, biomaterials, biomechanics, research, or graduate and professional school preparation.",
    difficulty: "Very demanding",
    difficultyScore: 5,
    salaryRange: "$62k-$116k",
    salaryMidpoint: 89000,
    sampleClasses: ["BIOE 1010 Bioengineering Freshman Seminar", "BIOL 1030 General Biology I", "CH 1010 General Chemistry", "BIOE 3020 Bioinstrumentation"],
    careerPaths: ["Biomedical engineer", "Medical device engineer", "Biomaterials researcher", "Clinical technology specialist"],
    tags: ["biology", "medical", "devices", "research"],
    links: [clemsonDegree("bioengineering"), careerExplorer("bioengineering"), bls],
  },
  {
    id: "environmental-engineering",
    name: "Environmental Engineering",
    area: "Engineering",
    degreeType: "B.S.",
    college: "College of Engineering, Computing and Applied Sciences",
    summary: "Water quality, air quality, sustainability, remediation, and public health systems.",
    description:
      "Environmental engineering is for students who want applied engineering with direct environmental impact. Expect chemistry, fluid systems, policy context, design, and field-aware problem solving.",
    difficulty: "Demanding",
    difficultyScore: 4,
    salaryRange: "$63k-$105k",
    salaryMidpoint: 84000,
    sampleClasses: ["EES 2010 Introduction to Environmental Engineering", "CH 1020 General Chemistry", "CE 3410 Fluid Mechanics", "EES 4010 Environmental Engineering Design"],
    careerPaths: ["Environmental engineer", "Water resources engineer", "Remediation consultant", "Sustainability analyst"],
    tags: ["environment", "water", "chemistry", "public health"],
    links: [clemsonDegree("environmental-engineering"), careerExplorer("environmental-engineering"), bls],
  },
  {
    id: "industrial-engineering",
    name: "Industrial Engineering",
    area: "Engineering",
    degreeType: "B.S.",
    college: "College of Engineering, Computing and Applied Sciences",
    summary: "Optimization, operations, supply chains, ergonomics, analytics, and process improvement.",
    description:
      "Industrial engineering is a systems major. It fits students who enjoy math, people, business constraints, and making complex operations faster, safer, cheaper, or more reliable.",
    difficulty: "Demanding",
    difficultyScore: 4,
    salaryRange: "$72k-$124k",
    salaryMidpoint: 98000,
    sampleClasses: ["IE 2010 Industrial Engineering Design", "IE 3600 Deterministic Operations Research", "IE 3800 Engineering Economy", "IE 4610 Production Planning and Control"],
    careerPaths: ["Industrial engineer", "Operations analyst", "Supply chain analyst", "Process improvement engineer"],
    tags: ["optimization", "operations", "analytics", "systems"],
    links: [clemsonDegree("industrial-engineering"), careerExplorer("industrial-engineering"), bls],
  },
  {
    id: "materials-science-engineering",
    name: "Materials Science and Engineering",
    area: "Engineering",
    degreeType: "B.S.",
    college: "College of Engineering, Computing and Applied Sciences",
    summary: "Metals, polymers, ceramics, nanomaterials, testing, and materials design.",
    description:
      "Materials science asks why materials behave the way they do and how to make them better. It connects chemistry, physics, manufacturing, sustainability, and product performance.",
    difficulty: "Demanding",
    difficultyScore: 4,
    salaryRange: "$72k-$125k",
    salaryMidpoint: 97000,
    sampleClasses: ["MSE 2100 Introduction to Materials Science", "MSE 3270 Materials Laboratory", "MSE 4150 Mechanical Behavior of Materials", "PHYS 1220 Physics with Calculus I"],
    careerPaths: ["Materials engineer", "Quality engineer", "Failure analysis engineer", "Semiconductor process engineer"],
    tags: ["materials", "testing", "chemistry", "manufacturing"],
    links: [clemsonDegree("materials-science-and-engineering"), careerExplorer("materials-science-and-engineering"), bls],
  },
  {
    id: "biological-sciences",
    name: "Biological Sciences",
    area: "Life Sciences",
    degreeType: "B.S.",
    college: "College of Science",
    summary: "Organisms, cells, ecology, evolution, physiology, and lab-based discovery.",
    description:
      "A flexible life science major for students considering research, health professions, conservation, biotech, or graduate school. It rewards curiosity, reading, lab discipline, and strong chemistry habits.",
    difficulty: "Demanding",
    difficultyScore: 4,
    salaryRange: "$46k-$94k",
    salaryMidpoint: 70000,
    sampleClasses: ["BIOL 1030 General Biology I", "BIOL 1040 General Biology II", "GEN 3020 Molecular and General Genetics", "BCHM 3050 Essential Elements of Biochemistry"],
    careerPaths: ["Research technician", "Healthcare pathway", "Wildlife biologist", "Biotech associate"],
    tags: ["biology", "pre-health", "ecology", "lab"],
    links: [clemsonDegree("biological-sciences"), careerExplorer("biology"), bls],
  },
  {
    id: "genetics",
    name: "Genetics",
    area: "Life Sciences",
    degreeType: "B.S.",
    college: "College of Science",
    summary: "DNA, inheritance, genomics, molecular biology, and biotechnology.",
    description:
      "Genetics is a focused life science path for students who like molecular explanations and lab work. It can support biotech, research, genetic counseling preparation, medicine, or graduate study.",
    difficulty: "Demanding",
    difficultyScore: 4,
    salaryRange: "$52k-$100k",
    salaryMidpoint: 76000,
    sampleClasses: ["GEN 3000 Fundamental Genetics", "GEN 3020 Molecular and General Genetics", "BIOL 1030 General Biology I", "BCHM 3050 Essential Elements of Biochemistry"],
    careerPaths: ["Genomics lab analyst", "Biotech research associate", "Genetic counseling pathway", "Clinical lab scientist"],
    tags: ["DNA", "genomics", "biotech", "lab"],
    links: [clemsonDegree("genetics"), careerExplorer("genetics"), bls],
  },
  {
    id: "microbiology",
    name: "Microbiology",
    area: "Life Sciences",
    degreeType: "B.S.",
    college: "College of Science",
    summary: "Bacteria, viruses, immunology, microbial ecology, and lab diagnostics.",
    description:
      "Microbiology is a hands-on path for students interested in infectious disease, biotech, food safety, environmental systems, or medical and graduate school preparation.",
    difficulty: "Demanding",
    difficultyScore: 4,
    salaryRange: "$48k-$94k",
    salaryMidpoint: 71000,
    sampleClasses: ["MICR 3050 General Microbiology", "MICR 3060 General Microbiology Laboratory", "BIOL 1040 General Biology II", "BCHM 3050 Essential Elements of Biochemistry"],
    careerPaths: ["Microbiologist", "Clinical lab scientist", "Food safety scientist", "Biotech quality analyst"],
    tags: ["microbes", "health", "lab", "biotech"],
    links: [clemsonDegree("microbiology"), careerExplorer("microbiology"), bls],
  },
  {
    id: "chemistry",
    name: "Chemistry",
    area: "Physical Sciences",
    degreeType: "B.S.",
    college: "College of Science",
    summary: "Molecules, reactions, materials, analysis, synthesis, and lab technique.",
    description:
      "Chemistry is a core science major for students who like precise lab work and molecular problem solving. It supports research, materials, medicine, pharmaceuticals, environmental work, and teaching.",
    difficulty: "Demanding",
    difficultyScore: 4,
    salaryRange: "$50k-$105k",
    salaryMidpoint: 77000,
    sampleClasses: ["CH 1010 General Chemistry", "CH 2230 Organic Chemistry", "CH 3300 Physical Chemistry", "CH 4130 Instrumental Analysis"],
    careerPaths: ["Chemist", "Pharmaceutical scientist", "Materials scientist", "Forensic science pathway"],
    tags: ["chemistry", "lab", "materials", "medicine"],
    links: [clemsonDegree("chemistry"), careerExplorer("chemistry"), bls],
  },
  {
    id: "physics",
    name: "Physics",
    area: "Physical Sciences",
    degreeType: "B.S.",
    college: "College of Science",
    summary: "Matter, motion, energy, computation, instrumentation, and mathematical modeling.",
    description:
      "Physics is built for students who want deep fundamentals. It is math-heavy and versatile, with pathways into research, engineering, data, finance, aerospace, education, and graduate school.",
    difficulty: "Very demanding",
    difficultyScore: 5,
    salaryRange: "$55k-$112k",
    salaryMidpoint: 84000,
    sampleClasses: ["PHYS 1220 Physics with Calculus I", "PHYS 2210 Physics with Calculus III", "PHYS 3110 Mechanics", "PHYS 3220 Electricity and Magnetism"],
    careerPaths: ["Research scientist", "Data analyst", "Aerospace engineer pathway", "Physics teacher"],
    tags: ["math", "modeling", "research", "energy"],
    links: [clemsonDegree("physics"), careerExplorer("physics"), bls],
  },
  {
    id: "geology",
    name: "Geology",
    area: "Physical Sciences",
    degreeType: "B.S.",
    college: "College of Science",
    summary: "Earth systems, rocks, water, hazards, resources, and field investigation.",
    description:
      "Geology mixes field work, lab work, mapping, chemistry, physics, and environmental context. It is a strong fit for students who like outdoor evidence and practical science.",
    difficulty: "Moderate",
    difficultyScore: 3,
    salaryRange: "$55k-$112k",
    salaryMidpoint: 84000,
    sampleClasses: ["GEOL 1010 Physical Geology", "GEOL 2050 Mineralogy", "GEOL 3020 Structural Geology", "GEOL 3140 Hydrogeology"],
    careerPaths: ["Geologist", "Hydrogeologist", "Environmental consultant", "GIS analyst"],
    tags: ["earth", "field work", "water", "environment"],
    links: [clemsonDegree("geology"), careerExplorer("geology"), bls],
  },
  {
    id: "mathematical-sciences",
    name: "Mathematical Sciences",
    area: "Math & Data",
    degreeType: "B.S.",
    college: "College of Science",
    summary: "Pure math, applied math, statistics, computing, modeling, and data reasoning.",
    description:
      "Mathematical sciences is a powerful base for analytics, actuarial work, research, computing, teaching, finance, and graduate study. It rewards abstraction and patient problem solving.",
    difficulty: "Very demanding",
    difficultyScore: 5,
    salaryRange: "$58k-$125k",
    salaryMidpoint: 92000,
    sampleClasses: ["MATH 1060 Calculus of One Variable I", "MATH 2060 Calculus of Several Variables", "MATH 3110 Linear Algebra", "MATH 3600 Introduction to Applied Statistics"],
    careerPaths: ["Data analyst", "Actuary", "Quantitative analyst", "Math teacher"],
    tags: ["math", "statistics", "analytics", "modeling"],
    links: [clemsonDegree("mathematical-sciences"), careerExplorer("mathematics"), bls],
  },
];

export const clemsonStemAreas: ClemsonStemArea[] = [
  "Computing",
  "Engineering",
  "Life Sciences",
  "Physical Sciences",
  "Math & Data",
];

export const clemsonStemDifficulties: ClemsonStemDifficulty[] = ["Moderate", "Demanding", "Very demanding"];

const clemsonCatalog = {
  label: "Clemson catalog",
  href: "https://catalog.clemson.edu/",
  type: "official" as const,
};

const academicSuccess = {
  label: "Clemson Academic Success Center",
  href: "https://www.clemson.edu/asc/",
  type: "official" as const,
};

const bigFutureMajors = {
  label: "College Board BigFuture majors",
  href: "https://bigfuture.collegeboard.org/explore-careers/majors",
  type: "career facts" as const,
};

const collegeScorecard = {
  label: "College Scorecard",
  href: "https://collegescorecard.ed.gov/",
  type: "career facts" as const,
};

export const deepMajorGuides: Partial<Record<string, DeepMajorGuide>> = {
  bioengineering: {
    researchStatus: "Deep v1",
    oneLineReality:
      "Bioengineering is engineering for human health, but students should expect real engineering math and design before the medical-device story starts to feel concrete.",
    bottomLine: {
      recommendation:
        "Choose Bioengineering if you want health-focused engineering and you are willing to build a specialty early. Do not choose it only because it sounds like the perfect pre-med label.",
      safestPath: "Pick a lane by sophomore year: devices, instrumentation, biomaterials/tissue, biomechanics, health data, research, or pre-med prerequisites.",
    },
    salaryMedian: "$106,950",
    salaryContext: "BLS median pay for bioengineers and biomedical engineers. Individual roles vary by industry, location, graduate training, and internships.",
    jobOutlook: "5% growth",
    weeklyHoursRange: "45-60 hrs/wk",
    crunchWeekRange: "55-70+ hrs/wk",
    hardestClasses: ["Biomechanics", "Biomaterials", "Circuits/bioinstrumentation", "Biotransport", "Signals and systems", "Physiological modeling"],
    bachelorJobClarity: "Medium",
    gradSchoolPressure: "Medium-high",
    satisfactionSignal: "CareerExplorer reports biomedical engineers at 3.4/5 career happiness; survey-based, not official labor data.",
    earlyCareerSignal: "CareerExplorer degree estimate around $60,764; not equivalent to BLS occupation pay.",
    underemploymentSignal: "Missing reliable major-specific underemployment data in the packet.",
    mathIntensity: 4,
    codingIntensity: 2,
    labIntensity: 5,
    projectIntensity: 4,
    writingIntensity: 3,
    bestForSnapshot: "Biology-minded students who want to design, measure, test, and build for health.",
    watchOutSnapshot: "It is not biology with a few gadgets; the engineering core is real.",
    firstYearVibe: "Chemistry, calculus, biology, physics, and engineering habits before the medical-device story gets exciting.",
    studentMisconceptions: [
      "It is not automatically easier than other engineering majors.",
      "It is not automatically the best pre-med route for every student.",
      "The broad degree needs research, co-op, design, or lab experience to feel career-ready.",
    ],
    commonCareerPaths: ["Biomedical engineer", "Medical device engineer", "Biomaterials research", "Quality engineer", "Clinical technology", "Pre-med or graduate research"],
    normalWeek: ["Core lectures in chemistry, biology, physics, math, and engineering", "Problem sets and lab prep", "Design-team or research meetings if the student is building a niche"],
    crunchWeek: ["Lab reports plus exams", "Design-project deadlines", "Recruiting or research applications layered on top of technical classes"],
    difficultyByYear: [
      { year: "First year", reality: "Mostly foundations: chemistry, calculus, biology, physics, computing, and intro engineering." },
      { year: "Sophomore/junior", reality: "The major starts feeling like three fields at once: mechanics, biology, circuits/signals, labs, and design." },
      { year: "Senior", reality: "Capstone, research, and specialization decide whether the degree feels employable or too broad." },
    ],
    bachelorRoles: ["Quality engineer", "Validation/test engineer", "Manufacturing/process engineer", "Clinical engineer", "Regulatory documentation", "Device support", "Research assistant"],
    gradSchoolRoles: ["Tissue engineering R&D", "Biomaterials research", "Neural engineering", "Advanced imaging research", "Professor", "Medical school"],
    employabilityMoves: ["Learn a traditional engineering skill deeply", "Get a co-op, internship, lab, or design-team project", "Build proof in CAD, circuits/signals, wet lab, data, quality, or regulatory work"],
    wishIKnew: {
      repeatedAdvice: ["Specialize earlier than you think.", "Do not rely on the word biomedical to get hired.", "Learn a traditional engineering skill deeply."],
      repeatedRegrets: ["The major can feel too broad if you never pick a lane.", "Some device/R&D roles prefer ME, EE, ChemE, or graduate training."],
      repeatedMisconceptions: ["BME is automatically the best pre-med major.", "Healthcare growth means the bachelor-level job market is simple."],
    },
    comparisons: [
      { title: "BME vs Biology", chooseThis: "Choose BME if you want math, physics, systems, devices, and design.", chooseOther: "Choose Biology if you want life-science depth or pre-health flexibility without engineering intensity.", commonMistake: "Assuming BME is just biology with better job outcomes." },
      { title: "BME vs Mechanical Engineering", chooseThis: "Choose BME if you are sure the healthcare application is the point.", chooseOther: "Choose ME if you want a broader hardware/design job market and can add biomedical electives or projects.", commonMistake: "Ignoring that many device-design roles value traditional ME depth." },
      { title: "BME vs Pre-Med", chooseThis: "Choose BME if you would still be happy as an engineer if medicine does not happen.", chooseOther: "Choose a different pre-med route if GPA protection and prerequisite flexibility matter more.", commonMistake: "Choosing the hardest-sounding pre-med label instead of planning GPA and prerequisites." },
      { title: "BME vs Biochemistry", chooseThis: "Choose BME for devices, mechanics, instrumentation, and systems.", chooseOther: "Choose Biochemistry for molecular life science, pharma, enzymes, proteins, and pre-med science depth.", commonMistake: "Treating both as interchangeable pre-health majors." },
    ],
    prepPlan: [
      { week: "Week 1", focus: "Math and science base", actions: "Review algebra, trig, calculus readiness, physics mechanics, chemistry, and basic cell biology." },
      { week: "Week 2", focus: "Tools", actions: "Try Python or MATLAB, Excel, and a beginner CAD tool like Onshape or Fusion 360." },
      { week: "Week 3", focus: "Tiny project", actions: "Build or sketch a sensor, CAD prosthetic concept, Arduino health monitor, or heart-rate data analysis." },
      { week: "Week 4", focus: "Career lane", actions: "Compare devices, biomaterials, biomechanics, tissue, health data, pre-med, and research paths." },
    ],
    evidence: {
      hardData: ["BLS median pay/job outlook", "O*NET task data", "BigFuture field description"],
      curriculum: ["Berkeley Bioengineering", "Purdue BME", "Clemson degree/department/catalog links"],
      anecdotal: ["Reddit BME regret/job-market discussions", "YouTube BME wish-I-knew and BME-vs-ME patterns"],
      confidentClaims: ["The major is broad", "Internships/research/specialization matter heavily", "Pre-med requires careful GPA and prerequisite planning"],
      variesBySchool: ["Exact first-year sequence", "Required organic/circuits/transport depth", "Local co-op/research access"],
    },
    missingInfo: ["School-specific Clemson workload by semester", "College Scorecard major-level outcome data", "Verified Clemson student quotes", "Exact internship placement patterns"],
    sourceLinks: [
      { label: "BLS: Bioengineers and Biomedical Engineers", href: "https://www.bls.gov/ooh/architecture-and-engineering/bioengineers-and-biomedical-engineers.htm", type: "career facts" },
      { label: "O*NET: Bioengineers and Biomedical Engineers", href: "https://www.onetonline.org/link/summary/17-2031.00", type: "career facts" },
      { label: "Clemson Bioengineering degree", href: "https://www.clemson.edu/degrees/bioengineering", type: "official" },
    ],
    bestFor: [
      "Students who like biology but want to build, measure, model, or design rather than only memorize.",
      "Students considering medical devices, biomaterials, biomechanics, research, pre-med, or graduate school.",
      "Students who can tolerate ambiguity because bioengineering careers split into several different paths.",
    ],
    mayStruggleIf: [
      "You want biology without calculus, physics, circuits, statistics, or engineering design.",
      "You need a major with one obvious job title after graduation.",
      "You dislike labs and long-term team projects.",
    ],
    firstYearReality:
      "The early year usually feels less like inventing prosthetics and more like building the base: chemistry, biology, calculus, physics, programming or computing, and intro engineering habits. The students who do well treat the first year as foundation-building, not proof that the major is boring.",
    weeklyLoad:
      "Plan for a demanding STEM week: lectures, labs, problem sets, reading, and group work. The hard part is not one class by itself; it is keeping chemistry, math, biology, and engineering assignments moving at the same time.",
    classTexture: [
      "Biology and chemistry supply the living-system vocabulary.",
      "Calculus, physics, and statistics support modeling and measurement.",
      "Engineering design courses teach constraints, tradeoffs, testing, and documentation.",
      "Upper-level work often becomes more specific: biomaterials, biomechanics, bioinstrumentation, medical devices, or research methods.",
    ],
    hardParts: [
      "The major can feel broad, so students need to actively choose internships, labs, design teams, or pre-health preparation.",
      "Industry roles may expect strong technical proof: CAD, data analysis, lab skills, quality systems, or device design experience.",
      "Pre-med students need to watch prerequisites carefully instead of assuming the major covers everything automatically.",
    ],
    prepareBeforeCollege: [
      "Get comfortable with calculus readiness, chemistry basics, and reading scientific diagrams.",
      "Learn spreadsheet/data habits early; lab and design work rewards clean notes.",
      "Watch medical-device, biomechanics, and biomaterials explainers to see which branch actually interests you.",
      "Ask older students about labs, research groups, and design teams by sophomore year, not senior year.",
    ],
    careerNotes: [
      "Common paths include biomedical engineering, medical device work, biomaterials, clinical technology, quality engineering, research, and graduate or professional school.",
      "Career outcomes depend heavily on internships, co-ops, research, and whether the student leans toward industry, medicine, or graduate school.",
      "Students should compare bioengineering with biology, mechanical engineering, chemical engineering, and pre-health routes before committing.",
    ],
    graduateSchoolFit:
      "Strong fit for students considering graduate research, medical school, device design, or specialized biomedical fields, but the student must plan prerequisites and experience intentionally.",
    commonMisconceptions: [
      "It is not an easier version of engineering because it includes biology.",
      "It is not automatically the best pre-med major for every student.",
      "The degree alone does not replace internships, research, or portfolio-style proof of skills.",
    ],
    faq: [
      {
        question: "Is bioengineering good for pre-med?",
        answer:
          "It can be, but only if you track medical-school prerequisites and protect your GPA. It is often more engineering-heavy than students expect.",
      },
      {
        question: "What should I do first year?",
        answer:
          "Build strong chemistry, calculus, and study systems. Also start noticing whether you like devices, tissue/biomaterials, biomechanics, or research.",
      },
      {
        question: "How do I make the major practical?",
        answer:
          "Join a design team, lab, co-op, internship, or project where you can point to something you built, measured, tested, or analyzed.",
      },
    ],
    usefulLinks: [
      { label: "Clemson Bioengineering degree", href: "https://www.clemson.edu/degrees/bioengineering", type: "official" },
      { label: "Clemson Bioengineering department", href: "https://www.clemson.edu/cecas/departments/bioengineering/", type: "official" },
      clemsonCatalog,
      { label: "BLS: Bioengineers and Biomedical Engineers", href: "https://www.bls.gov/ooh/architecture-and-engineering/bioengineers-and-biomedical-engineers.htm", type: "career facts" },
      { label: "O*NET: Bioengineers and Biomedical Engineers", href: "https://www.onetonline.org/link/summary/17-2031.00", type: "career facts" },
      { label: "YouTube search: first year biomedical engineering advice", href: "https://www.youtube.com/results?search_query=first+year+biomedical+engineering+major+advice", type: "video search" },
      { label: "YouTube search: what I wish I knew biomedical engineering", href: "https://www.youtube.com/results?search_query=what+I+wish+I+knew+before+biomedical+engineering+major", type: "video search" },
      academicSuccess,
    ],
    researchThemes: [
      "Repeated advice warns students that bioengineering is broad and needs intentional specialization.",
      "Many student/professional explainers distinguish pre-med, research, and device-industry paths.",
      "First-year advice clusters around chemistry, calculus, lab habits, and finding projects early.",
    ],
  },
  "computer-science": {
    researchStatus: "Deep v1",
    oneLineReality:
      "Computer Science rewards students who practice consistently; the gap between passing classes and becoming hireable is usually projects, debugging stamina, and internships.",
    bottomLine: {
      recommendation:
        "Choose Computer Science if you can tolerate being stuck, debugging, and learning outside class. Do not choose it only because you heard tech salaries are high.",
      safestPath: "Treat classes as the floor, then build projects, Git habits, internship prep, and communication skills early.",
    },
    salaryMedian: "$133,080",
    salaryContext: "BLS May 2024 median pay for software developers. Software QA/tester, data, security, and analyst roles use different salary bands.",
    jobOutlook: "Strong tech demand",
    weeklyHoursRange: "35-55 hrs/wk",
    crunchWeekRange: "50-70 hrs/wk",
    hardestClasses: ["Data structures", "Discrete math", "Algorithms", "Computer systems", "Operating systems", "Theory of computation"],
    bachelorJobClarity: "High",
    gradSchoolPressure: "Low",
    satisfactionSignal: "CareerExplorer salary satisfaction for software engineers is around 3.6/5; survey-based.",
    earlyCareerSignal: "NY Fed-style CS major signal: about $87k early-career and $120k mid-career median wage.",
    underemploymentSignal: "NY Fed-style CS major signal: about 7.0% unemployment and 19.1% underemployment; market varies sharply.",
    mathIntensity: 4,
    codingIntensity: 5,
    labIntensity: 1,
    projectIntensity: 5,
    writingIntensity: 2,
    bestForSnapshot: "Students who like building, debugging, logic, systems, AI, or automating annoying things.",
    watchOutSnapshot: "Classes alone are rarely enough; projects and internship prep matter a lot.",
    firstYearVibe: "Programming fundamentals, debugging, discrete-style thinking, and the first taste of long project nights.",
    studentMisconceptions: [
      "CS is not just typing code; it includes systems, math, design, communication, and tradeoffs.",
      "AI tools do not replace knowing what your code does.",
      "A transcript is weaker without projects, Git, internships, or proof that you can ship.",
    ],
    commonCareerPaths: ["Software engineer", "AI/ML engineer", "Cybersecurity analyst", "Data engineer", "Product engineer", "Systems developer"],
    normalWeek: ["Programming assignments", "Discrete/math practice", "Debugging and reading documentation", "Small project work or club work"],
    crunchWeek: ["Large project deadline", "Algorithms/systems exam", "Internship applications or technical interview prep", "Hours lost to one stubborn bug"],
    difficultyByYear: [
      { year: "First year", reality: "Intro programming and math foundations; the big shift is learning to debug without panicking." },
      { year: "Sophomore/junior", reality: "Data structures, algorithms, systems, and theory separate tutorial comfort from CS understanding." },
      { year: "Senior", reality: "Specialization, internships, larger projects, and recruiting pressure matter as much as classes." },
    ],
    bachelorRoles: ["Software engineer", "Frontend/backend/full-stack developer", "QA automation", "Data analyst", "Data engineer", "Security analyst", "Technical consultant"],
    gradSchoolRoles: ["AI research scientist", "ML research", "Theory", "Graphics research", "Advanced robotics perception", "Professor"],
    employabilityMoves: ["Build working projects", "Use Git/GitHub", "Learn data structures and algorithms", "Get internships", "Practice explaining tradeoffs and debugging"],
    wishIKnew: {
      repeatedAdvice: ["Start projects earlier.", "Learn Git, terminal, databases, and debugging outside class.", "Do internships before senior year."],
      repeatedRegrets: ["Waiting for classes to make you job-ready.", "Comparing yourself to classmates who coded for years.", "Ignoring communication skills."],
      repeatedMisconceptions: ["CS is just coding.", "A CS degree guarantees a tech job.", "AI makes fundamentals optional."],
    },
    comparisons: [
      { title: "CS vs Computer Engineering", chooseThis: "Choose CS for software, algorithms, systems, AI, and theory.", chooseOther: "Choose CE for hardware, embedded systems, digital logic, circuits, and low-level computing.", commonMistake: "Choosing CE for software jobs without wanting circuits/hardware." },
      { title: "CS vs Information Systems", chooseThis: "Choose CS for deeper technical and math-heavy computing.", chooseOther: "Choose Information Systems for business process, databases, enterprise tools, analytics, and implementation.", commonMistake: "Assuming both have the same coding depth." },
      { title: "CS vs Data Science", chooseThis: "Choose CS for broader software depth and systems thinking.", chooseOther: "Choose Data Science for statistics, data cleaning, modeling, visualization, and applied ML sooner.", commonMistake: "Thinking data science is just CS with charts." },
      { title: "CS vs Math/Statistics", chooseThis: "Choose CS if you want to build and deploy computational tools.", chooseOther: "Choose Math/Stats if you want proof, inference, modeling, and data reasoning; add coding for employability.", commonMistake: "Ignoring statistics if your goal is data science." },
    ],
    prepPlan: [
      { week: "Week 1", focus: "Programming basics", actions: "Learn Python or JavaScript basics and write small scripts instead of only watching tutorials." },
      { week: "Week 2", focus: "Tools", actions: "Install Git, use the terminal, and push one tiny project to GitHub." },
      { week: "Week 3", focus: "Mini project", actions: "Build a small website, game, bot, automation script, or data tool." },
      { week: "Week 4", focus: "Career reality", actions: "Read internship postings, note required skills, and compare CS with CE, IS, data science, and math." },
    ],
    evidence: {
      hardData: ["BLS software developer and computer/IT data", "NY Fed-style CS major outcomes", "Prospects skills/career guide"],
      curriculum: ["Berkeley CS lower division", "MIT CS path", "Clemson degree/department/catalog links"],
      anecdotal: ["YouTube CS wish-I-knew videos", "Reddit first-year CS and tech-career discussions"],
      confidentClaims: ["Projects and internships matter", "Debugging is a core student experience", "The junior market is not frictionless"],
      variesBySchool: ["Language sequence", "Internship access", "AI/data/security specialization options"],
    },
    missingInfo: ["Clemson-specific CS internship placement", "Direct student workload survey", "Current junior-market outcome by school", "Verified student satisfaction by major"],
    sourceLinks: [
      { label: "BLS: Software Developers", href: "https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm", type: "career facts" },
      { label: "O*NET: Software Developers", href: "https://www.onetonline.org/link/summary/15-1252.00", type: "career facts" },
      { label: "Clemson Computer Science degree", href: "https://www.clemson.edu/degrees/computer-science", type: "official" },
    ],
    bestFor: [
      "Students who enjoy logic, puzzles, building software, automation, systems, or AI tools.",
      "Students willing to learn outside class through projects, documentation, and debugging.",
      "Students who can handle frustration and keep iterating when code breaks.",
    ],
    mayStruggleIf: [
      "You only like technology as a user and dislike slow problem solving.",
      "You expect lectures alone to make you job-ready.",
      "You avoid math, abstraction, and reading error messages carefully.",
    ],
    firstYearReality:
      "The first year often centers on programming fundamentals, discrete-style thinking, calculus or math requirements, and learning how to debug. Students usually improve fastest when they write code frequently instead of waiting for big assignments.",
    weeklyLoad:
      "Workload is spiky. Some weeks look normal, then a programming project can absorb many extra hours because one bug blocks everything. Starting early matters more in CS than almost any motivational slogan.",
    classTexture: [
      "Intro programming builds syntax, functions, loops, data structures, and debugging habits.",
      "Discrete math and algorithms build proof-like and efficiency thinking.",
      "Systems courses show how software interacts with operating systems, memory, networks, and hardware.",
      "Upper-level paths branch into AI, cybersecurity, software engineering, graphics, data, theory, or systems.",
    ],
    hardParts: [
      "Debugging can feel personal until students learn that broken code is normal.",
      "Internships often require skills beyond class: Git, projects, technical interviews, and communication.",
      "AI tools can help, but students still need to understand what the code does.",
    ],
    prepareBeforeCollege: [
      "Learn one language enough to build small projects, not just watch tutorials.",
      "Practice Git, command line basics, and reading documentation.",
      "Build one tiny public project before freshman year: website, script, game, bot, or data tool.",
      "Start technical interview basics later, but first build comfort with actual coding.",
    ],
    careerNotes: [
      "Common paths include software engineering, AI/ML, cybersecurity, data engineering, product engineering, systems, and technical consulting.",
      "Salary ranges are strong but vary widely by location, internships, interview prep, market timing, and skill depth.",
      "Projects, internships, and communication skills separate students with similar transcripts.",
    ],
    graduateSchoolFit:
      "Graduate school is useful for research-heavy AI, theory, systems, or specialized technical work, but many software roles are accessible with a strong bachelor's plus projects and internships.",
    commonMisconceptions: [
      "CS is not only coding; it also includes math, systems, theory, design, and tradeoffs.",
      "A degree does not automatically create a portfolio.",
      "Using AI to skip understanding is risky because interviews, debugging, and architecture still test fundamentals.",
    ],
    faq: [
      {
        question: "Do I need to know how to code before college?",
        answer:
          "No, but basic practice helps a lot. Even a few small projects can make the first programming sequence feel less intimidating.",
      },
      {
        question: "What should I do besides classes?",
        answer:
          "Build projects, learn Git, join technical clubs, look for internships early, and practice explaining your work clearly.",
      },
      {
        question: "Is CS still worth it with AI?",
        answer:
          "Yes for students who understand fundamentals and can use AI as a tool. The bar shifts toward better problem framing, debugging, and shipping useful systems.",
      },
    ],
    usefulLinks: [
      { label: "Clemson Computer Science degree", href: "https://www.clemson.edu/degrees/computer-science", type: "official" },
      { label: "Clemson School of Computing", href: "https://www.clemson.edu/cecas/departments/computing/", type: "official" },
      clemsonCatalog,
      { label: "BLS: Software Developers", href: "https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm", type: "career facts" },
      { label: "O*NET: Software Developers", href: "https://www.onetonline.org/link/summary/15-1252.00", type: "career facts" },
      { label: "freeCodeCamp", href: "https://www.freecodecamp.org/", type: "study resource" },
      { label: "YouTube search: what I wish I knew computer science major", href: "https://www.youtube.com/results?search_query=what+I+wish+I+knew+before+computer+science+major", type: "video search" },
      { label: "YouTube search: first year computer science advice", href: "https://www.youtube.com/results?search_query=first+year+computer+science+major+advice", type: "video search" },
    ],
    researchThemes: [
      "Repeated creator advice emphasizes projects, internships, Git, and debugging over passive tutorial watching.",
      "Career sources connect CS to software, systems, data, security, and AI roles rather than one single job.",
      "First-year student advice consistently says to start assignments early because debugging time is unpredictable.",
    ],
  },
  "mechanical-engineering": {
    researchStatus: "Deep v1",
    oneLineReality:
      "Mechanical Engineering is the broad physical-systems major: math, physics, CAD, design, thermodynamics, labs, and teams all show up.",
    bottomLine: {
      recommendation:
        "Choose Mechanical Engineering if you like the physics of physical things and want a broad, bachelor-friendly engineering path.",
      safestPath: "Join a build team, learn CAD, get internship/co-op experience, and pick a specialty such as manufacturing, robotics, energy, HVAC, product, or aerospace.",
    },
    salaryMedian: "$102,320",
    salaryContext: "BLS median pay for mechanical engineers. Pay depends on industry, role, region, internships, and technical specialization.",
    jobOutlook: "9% growth",
    weeklyHoursRange: "45-60 hrs/wk",
    crunchWeekRange: "60-70+ hrs/wk",
    hardestClasses: ["Statics", "Dynamics", "Mechanics of materials", "Thermodynamics", "Fluid mechanics", "Heat transfer", "Controls"],
    bachelorJobClarity: "High",
    gradSchoolPressure: "Low",
    satisfactionSignal: "CareerExplorer reports mechanical engineer salary satisfaction around 3.4/5; survey-based.",
    earlyCareerSignal: "NY Fed-style reporting cites about $80k early-career and $120k mid-career for mechanical engineering major outcomes.",
    underemploymentSignal: "Missing reliable current underemployment number in the packet.",
    mathIntensity: 5,
    codingIntensity: 2,
    labIntensity: 3,
    projectIntensity: 5,
    writingIntensity: 3,
    bestForSnapshot: "Students who want to understand, design, test, and improve physical systems.",
    watchOutSnapshot: "Design is not just ideas or CAD; the math and physics decide whether things work.",
    firstYearVibe: "Calculus, physics, computing, and intro engineering before statics, thermo, fluids, and design make it feel real.",
    studentMisconceptions: [
      "Mechanical engineering is not only cars.",
      "CAD skill helps, but analysis and engineering judgment matter more.",
      "Being hands-on does not remove the calculus and physics load.",
    ],
    commonCareerPaths: ["Mechanical design engineer", "Manufacturing engineer", "Aerospace or automotive engineer", "Robotics engineer", "Energy systems", "Product development"],
    normalWeek: ["Physics-heavy problem sets", "CAD/design practice", "Labs or lab prep", "Project-team work if pursuing robotics, automotive, aerospace, or manufacturing"],
    crunchWeek: ["Thermo/fluids/controls exams", "CAD or design deadline", "Lab reports", "Capstone or club build push"],
    difficultyByYear: [
      { year: "First year", reality: "Calculus, physics, chemistry, programming, and intro engineering; not yet the dream-job version." },
      { year: "Sophomore/junior", reality: "Statics, dynamics, materials, thermo, fluids, controls, and labs bring the main technical pain." },
      { year: "Senior", reality: "Capstone, electives, internships, and project proof decide which branch of ME you look employable for." },
    ],
    bachelorRoles: ["Design engineer", "Manufacturing/process engineer", "Test engineer", "Quality engineer", "HVAC engineer", "Product engineer", "Project engineer"],
    gradSchoolRoles: ["Advanced robotics research", "Aerospace R&D", "CFD specialist", "Advanced materials research", "Professor", "High-end simulation roles"],
    employabilityMoves: ["Learn CAD and GD&T basics", "Join a hands-on project team", "Get internships/co-ops", "Learn Excel plus Python/MATLAB", "Document physical projects clearly"],
    wishIKnew: {
      repeatedAdvice: ["Join project teams early.", "Learn CAD outside class.", "Do not ignore manufacturing.", "Apply to internships before you feel ready."],
      repeatedRegrets: ["Dream jobs like robotics/aerospace/automotive require projects, not just passing classes.", "Many good entry ME jobs are not glamorous."],
      repeatedMisconceptions: ["ME is just cars.", "Design means only CAD.", "You do not need coding."],
    },
    comparisons: [
      { title: "ME vs Electrical Engineering", chooseThis: "Choose ME for motion, heat, fluids, structures, manufacturing, and physical products.", chooseOther: "Choose EE for circuits, signals, power, electronics, embedded systems, and communications.", commonMistake: "Choosing ME for robotics while avoiding electronics and controls." },
      { title: "ME vs Civil Engineering", chooseThis: "Choose ME for machines, products, thermal systems, and manufacturing.", chooseOther: "Choose Civil for buildings, infrastructure, transportation, geotechnical, water, and public works.", commonMistake: "Thinking both are just general engineering." },
      { title: "ME vs Aerospace Engineering", chooseThis: "Choose ME for broader fallback options.", chooseOther: "Choose Aerospace if you are sure about aircraft, spacecraft, propulsion, fluids, structures, and controls.", commonMistake: "Specializing early without checking job-market geography." },
      { title: "ME vs Biomedical Engineering", chooseThis: "Choose ME for broader hardware/design roles.", chooseOther: "Choose BME if the healthcare application matters more than broad engineering recognition.", commonMistake: "Assuming BME is always better for medical devices." },
    ],
    prepPlan: [
      { week: "Week 1", focus: "Physics foundation", actions: "Review calculus, vectors, trig, units, and free-body diagrams." },
      { week: "Week 2", focus: "CAD/tools", actions: "Try Onshape, Fusion 360, or SolidWorks tutorials plus Excel and basic Python/MATLAB." },
      { week: "Week 3", focus: "Physical mini project", actions: "Make a CAD assembly, 3D-printed part, small robot, bike repair, or Arduino mechanism." },
      { week: "Week 4", focus: "Career branches", actions: "Compare HVAC, manufacturing, robotics, aerospace, automotive, product, energy, and medtech paths." },
    ],
    evidence: {
      hardData: ["BLS mechanical engineer pay/outlook/openings", "O*NET mechanical tasks", "NY Fed-style salary signal"],
      curriculum: ["MIT ME", "Purdue ME maps", "Clemson degree/department/catalog links"],
      anecdotal: ["Reddit hard-class discussions", "YouTube ME wish-I-knew/workload themes"],
      confidentClaims: ["ME is broad and bachelor-friendly", "Projects and internships strongly shape specialty", "Thermo/fluids/dynamics/controls are common pain points"],
      variesBySchool: ["Capstone structure", "Club access", "Aerospace/robotics/manufacturing electives"],
    },
    missingInfo: ["Clemson-specific co-op placement", "Current underemployment signal", "Verified student satisfaction by school", "Local hardest-class survey"],
    sourceLinks: [
      { label: "BLS: Mechanical Engineers", href: "https://www.bls.gov/ooh/architecture-and-engineering/mechanical-engineers.htm", type: "career facts" },
      { label: "O*NET: Mechanical Engineers", href: "https://www.onetonline.org/link/summary/17-2141.00", type: "career facts" },
      { label: "Clemson Mechanical Engineering degree", href: "https://www.clemson.edu/degrees/mechanical-engineering", type: "official" },
    ],
    bestFor: [
      "Students who like how physical things move, heat, break, flow, or get manufactured.",
      "Students interested in automotive, aerospace, robotics, energy, product design, HVAC, manufacturing, or hardware startups.",
      "Students who enjoy both calculations and hands-on design constraints.",
    ],
    mayStruggleIf: [
      "You dislike physics, calculus, free-body diagrams, and long problem sets.",
      "You want pure design without analysis.",
      "You avoid team projects, labs, and technical documentation.",
    ],
    firstYearReality:
      "The first year usually builds the math, physics, computing, and engineering problem-solving base. The major becomes more recognizable once statics, dynamics, thermo, fluids, materials, and design courses arrive.",
    weeklyLoad:
      "Expect a demanding rhythm of problem sets, labs, CAD/design work, and exam prep. The load often becomes heavier when multiple technical classes assign long calculations at once.",
    classTexture: [
      "Statics and dynamics teach forces and motion.",
      "Thermodynamics, fluids, and heat transfer explain energy and transport.",
      "Materials and machine design connect equations to failure, strength, and manufacturing.",
      "Design courses require tradeoffs, prototypes, testing, and team communication.",
    ],
    hardParts: [
      "Problem setup is often harder than algebra; students need to draw, label, and reason before calculating.",
      "Internships and co-ops matter because the major is broad.",
      "CAD alone is not enough; analysis and engineering judgment matter.",
    ],
    prepareBeforeCollege: [
      "Strengthen calculus and physics fundamentals.",
      "Try basic CAD or 3D modeling so design tools feel less foreign.",
      "Join hands-on teams like robotics, automotive, aerospace, design-build, or maker groups.",
      "Practice explaining engineering decisions, not just getting the answer.",
    ],
    careerNotes: [
      "Common paths include mechanical design, manufacturing, automotive, aerospace, robotics, energy, HVAC, product development, and systems engineering.",
      "Because the major is broad, students should use projects and internships to point toward a specialty.",
      "Professional licensure can matter in some fields, especially public-facing engineering work.",
    ],
    graduateSchoolFit:
      "Useful for specialized areas such as robotics, advanced manufacturing, aerospace, materials, simulation, or research, but many industry roles start after the bachelor's degree.",
    commonMisconceptions: [
      "Mechanical engineering is not only cars.",
      "Design is not just making something look good; it includes constraints, forces, heat, cost, safety, and manufacturability.",
      "Being hands-on helps, but the math and physics core is unavoidable.",
    ],
    faq: [
      {
        question: "What makes mechanical engineering hard?",
        answer:
          "The combination of physics-based reasoning, long problem sets, labs, and design projects. Students often struggle when they memorize formulas without understanding systems.",
      },
      {
        question: "What should I do outside class?",
        answer:
          "Build something. Join a design team, learn CAD, document projects, and look for internships or co-ops early.",
      },
      {
        question: "Is it too broad?",
        answer:
          "It is broad by design. That is useful if you actively specialize through electives, projects, internships, or research.",
      },
    ],
    usefulLinks: [
      { label: "Clemson Mechanical Engineering degree", href: "https://www.clemson.edu/degrees/mechanical-engineering", type: "official" },
      { label: "Clemson Mechanical Engineering department", href: "https://www.clemson.edu/cecas/departments/me/", type: "official" },
      clemsonCatalog,
      { label: "BLS: Mechanical Engineers", href: "https://www.bls.gov/ooh/architecture-and-engineering/mechanical-engineers.htm", type: "career facts" },
      { label: "O*NET: Mechanical Engineers", href: "https://www.onetonline.org/link/summary/17-2141.00", type: "career facts" },
      { label: "YouTube search: first year mechanical engineering advice", href: "https://www.youtube.com/results?search_query=first+year+mechanical+engineering+major+advice", type: "video search" },
      { label: "YouTube search: what I wish I knew mechanical engineering", href: "https://www.youtube.com/results?search_query=what+I+wish+I+knew+before+mechanical+engineering", type: "video search" },
      academicSuccess,
    ],
    researchThemes: [
      "Advice repeatedly focuses on physics intuition, starting problem sets early, and joining hands-on teams.",
      "Career explanations describe mechanical engineering as broad, making internships and specialization important.",
      "Student explainers often warn that CAD/design interest must be paired with analysis and documentation.",
    ],
  },
  chemistry: {
    researchStatus: "Deep v1",
    oneLineReality:
      "Chemistry is a lab-and-concepts major where details matter: reactions, structure, analysis, math, lab technique, and patience all stack together.",
    bottomLine: {
      recommendation:
        "Choose Chemistry if you genuinely like molecules, lab evidence, mechanisms, and careful measurement. Do not choose it expecting automatic high-paying lab work with only the degree.",
      safestPath: "Get undergraduate research or instrumentation experience early and decide whether you are aiming for pharma, materials, environment, forensics, teaching, pre-health, or grad school.",
    },
    salaryMedian: "$84,150",
    salaryContext: "BLS median pay for chemists; materials scientists are listed separately at a higher median. Outcomes vary by lab role, graduate school, and industry.",
    jobOutlook: "5% growth",
    weeklyHoursRange: "40-55 hrs/wk",
    crunchWeekRange: "55-65+ hrs/wk",
    hardestClasses: ["Organic chemistry", "Physical chemistry", "Analytical/instrumental chemistry", "Inorganic chemistry", "Biochemistry", "Advanced labs"],
    bachelorJobClarity: "Medium-low",
    gradSchoolPressure: "High",
    satisfactionSignal: "CareerExplorer reports chemist salary satisfaction around 2.9/5 and chemistry degree job-prospect satisfaction around 3.4/5; survey-based.",
    earlyCareerSignal: "Older major-outcome proxy around $47k early-career and $85k mid-career; treat as directional and outdated until verified.",
    underemploymentSignal: "Older proxy around 39.5% underemployment and 65.4% graduate-degree share; needs a current source before production.",
    mathIntensity: 3,
    codingIntensity: 1,
    labIntensity: 5,
    projectIntensity: 3,
    writingIntensity: 4,
    bestForSnapshot: "Students who like molecules, lab work, patterns, medicine, materials, or research.",
    watchOutSnapshot: "Lab time and reports can feel like another class, especially when lecture work stacks up.",
    firstYearVibe: "A new language of bonding, stoichiometry, equilibrium, lab technique, units, and careful notes.",
    studentMisconceptions: [
      "Chemistry is not just memorizing the periodic table.",
      "Organic chemistry rewards steady pattern practice, not last-minute cramming.",
      "Chemistry and chemical engineering are related but not the same career path.",
    ],
    commonCareerPaths: ["Chemist", "Lab analyst", "Materials scientist", "Quality control", "Pharmaceuticals", "Environmental testing", "Pre-health or graduate research"],
    normalWeek: ["Lecture problem practice", "Lab prep and lab time", "Post-labs or reports", "Mechanism/model review", "Office hours when concepts stack"],
    crunchWeek: ["Organic or p-chem exams", "Long lab reports", "Advanced lab deadlines", "Research/lab work layered onto classes"],
    difficultyByYear: [
      { year: "First year", reality: "General chemistry, calculus, maybe physics, and intro labs build the language." },
      { year: "Sophomore/junior", reality: "Organic, analytical, p-chem, inorganic, and advanced labs create the real load." },
      { year: "Senior", reality: "Research, instrumentation, grad-school/professional-school planning, and career lane clarity matter." },
    ],
    bachelorRoles: ["QC chemist", "Analytical chemist", "Lab technician", "Research assistant", "Environmental testing analyst", "Formulation technician", "Forensic lab technician"],
    gradSchoolRoles: ["Medicinal chemist", "Principal scientist", "Research scientist", "Professor", "High-level pharma R&D", "Advanced materials research"],
    employabilityMoves: ["Get research early", "Learn instruments like chromatography/spectroscopy", "Keep strong lab notebooks", "Build Excel/Python/R data skills", "Clarify pharma/materials/environment/forensics/teaching/pre-health lane"],
    wishIKnew: {
      repeatedAdvice: ["Get research experience early.", "Learn instruments, not just theory.", "Understand BS-level roles may start as technician/QC jobs."],
      repeatedRegrets: ["Expected higher pay immediately.", "Chose chemistry only because high-school labs were fun.", "Did not compare chemical engineering."],
      repeatedMisconceptions: ["Chemistry guarantees a high-paying lab career.", "Organic chemistry is the whole major.", "Lab work is always exciting."],
    },
    comparisons: [
      { title: "Chemistry vs Chemical Engineering", chooseThis: "Choose Chemistry for molecules, reactions, synthesis, analysis, and lab science.", chooseOther: "Choose Chemical Engineering for process design, scale-up, plants, separations, thermodynamics, and manufacturing.", commonMistake: "Choosing Chemistry when you actually want higher-paid industrial process engineering." },
      { title: "Chemistry vs Biology", chooseThis: "Choose Chemistry for quantitative molecular explanations and physical science.", chooseOther: "Choose Biology for broader life systems, genetics, physiology, ecology, and organisms.", commonMistake: "Assuming both are the same pre-health experience." },
      { title: "Chemistry vs Biochemistry", chooseThis: "Choose Chemistry for organic, inorganic, physical, analytical, and materials breadth.", chooseOther: "Choose Biochemistry for proteins, enzymes, metabolism, DNA/RNA, cells, and molecular life science.", commonMistake: "Ignoring whether you like physical/math-heavy chemistry." },
      { title: "Chemistry vs Materials Science", chooseThis: "Choose Chemistry for molecules/reactions and lab analysis.", chooseOther: "Choose Materials Science for polymers, metals, ceramics, semiconductors, processing, devices, and engineering properties.", commonMistake: "Choosing Chemistry for materials jobs without engineering/materials coursework." },
    ],
    prepPlan: [
      { week: "Week 1", focus: "Chem foundations", actions: "Review stoichiometry, dimensional analysis, equilibrium, acids/bases, thermo basics, algebra, logs, and calculus basics." },
      { week: "Week 2", focus: "Lab/data habits", actions: "Practice clean lab notes, Excel, and basic Python for data handling." },
      { week: "Week 3", focus: "Light practice", actions: "Draw molecules and mechanisms lightly; do not try to self-teach all organic chemistry." },
      { week: "Week 4", focus: "Career lanes", actions: "Compare pharma, materials, environment, forensics, teaching, pre-health, chemical engineering, and grad school." },
    ],
    evidence: {
      hardData: ["BLS chemist/materials scientist pay", "BLS medical scientist related path", "Older major-outcome proxy"],
      curriculum: ["MIT Chemistry", "Berkeley Chemistry", "Clemson degree/department/catalog links"],
      anecdotal: ["Reddit chemistry regret/no-regret threads", "YouTube chemistry-major advice"],
      confidentClaims: ["Lab work/reporting is a major workload component", "Higher-level research often needs grad school", "BS-level pay can surprise students"],
      variesBySchool: ["Research access", "Instrumentation exposure", "Pre-health advising", "ChemFlex/biochem/materials options"],
    },
    missingInfo: ["Current major-level underemployment source", "Clemson chemistry outcome data", "Verified student satisfaction by school", "Local research placement patterns"],
    sourceLinks: [
      { label: "BLS: Chemists and Materials Scientists", href: "https://www.bls.gov/ooh/life-physical-and-social-science/chemists-and-materials-scientists.htm", type: "career facts" },
      { label: "O*NET: Chemists", href: "https://www.onetonline.org/link/summary/19-2031.00", type: "career facts" },
      { label: "Clemson Chemistry degree", href: "https://www.clemson.edu/degrees/chemistry", type: "official" },
    ],
    bestFor: [
      "Students who like molecular explanations, lab work, medicine, materials, pharmaceuticals, environment, or research.",
      "Students who can handle memorization and problem solving at the same time.",
      "Students who enjoy precise procedures and careful observation.",
    ],
    mayStruggleIf: [
      "You dislike labs, safety procedures, and detailed notebook habits.",
      "You want science without math or abstract models.",
      "You wait until the exam to learn reaction patterns or mechanisms.",
    ],
    firstYearReality:
      "General chemistry can feel like a new language: stoichiometry, bonding, thermodynamics, equilibrium, acids/bases, and lab technique. Students who do well practice problems steadily and treat lab as its own class, not an add-on.",
    weeklyLoad:
      "Chemistry workload is steady because lecture problems and lab reports both take time. Organic chemistry or physical chemistry can create heavier weeks later.",
    classTexture: [
      "General chemistry builds quantitative problem solving and atomic/molecular foundations.",
      "Organic chemistry emphasizes mechanisms, pattern recognition, structures, and practice.",
      "Analytical and instrumental chemistry focus on measurement quality and data.",
      "Physical chemistry brings more math, thermodynamics, kinetics, and quantum ideas.",
    ],
    hardParts: [
      "Students often underestimate lab prep and lab reports.",
      "Organic chemistry rewards daily pattern practice more than cramming.",
      "Physical chemistry can surprise students with math intensity.",
    ],
    prepareBeforeCollege: [
      "Review algebra, dimensional analysis, stoichiometry, bonding, and acid/base basics.",
      "Learn to keep organized lab notes and units.",
      "Practice explaining why a reaction or trend happens, not only what answer appears.",
      "Use office hours early because small misunderstandings compound quickly.",
    ],
    careerNotes: [
      "Common paths include chemist, lab analyst, materials science, pharmaceuticals, quality control, environmental testing, forensic pathways, teaching, medicine, and graduate research.",
      "Some chemistry careers benefit strongly from undergraduate research, internships, or graduate school.",
      "Students should compare chemistry with chemical engineering if they want process design and plant-scale systems.",
    ],
    graduateSchoolFit:
      "Strong fit for research-heavy chemistry, materials, pharmaceuticals, and specialized lab careers. Also common for pre-health students, but prerequisites and GPA planning matter.",
    commonMisconceptions: [
      "Chemistry is not just memorizing the periodic table.",
      "Lab skill is a real professional skill, not a side assignment.",
      "Chemical engineering and chemistry are related but lead to different types of work.",
    ],
    faq: [
      {
        question: "Is chemistry mostly memorization?",
        answer:
          "Some memorization matters, but the harder parts are patterns, mechanisms, calculations, lab reasoning, and knowing when a model applies.",
      },
      {
        question: "How should I prepare for organic chemistry?",
        answer:
          "Practice consistently, draw mechanisms, learn functional groups, and avoid cramming. Pattern recognition builds slowly.",
      },
      {
        question: "Do chemistry majors need research?",
        answer:
          "Not for every path, but research or lab experience is one of the best ways to make the degree practical and career-ready.",
      },
    ],
    usefulLinks: [
      { label: "Clemson Chemistry degree", href: "https://www.clemson.edu/degrees/chemistry", type: "official" },
      { label: "Clemson Chemistry department", href: "https://www.clemson.edu/science/departments/chemistry/", type: "official" },
      clemsonCatalog,
      { label: "BLS: Chemists and Materials Scientists", href: "https://www.bls.gov/ooh/life-physical-and-social-science/chemists-and-materials-scientists.htm", type: "career facts" },
      { label: "O*NET: Chemists", href: "https://www.onetonline.org/link/summary/19-2031.00", type: "career facts" },
      { label: "Khan Academy Chemistry", href: "https://www.khanacademy.org/science/chemistry", type: "study resource" },
      { label: "YouTube search: chemistry major advice", href: "https://www.youtube.com/results?search_query=chemistry+major+advice+what+I+wish+I+knew", type: "video search" },
      { label: "YouTube search: first year chemistry major", href: "https://www.youtube.com/results?search_query=first+year+chemistry+major+advice", type: "video search" },
    ],
    researchThemes: [
      "Repeated advice emphasizes steady practice, lab reports, office hours, and not cramming organic chemistry.",
      "Career sources split chemistry into lab, research, materials, pharma, environment, teaching, and health pathways.",
      "Student advice often warns that lab time can feel like an extra course.",
    ],
  },
  "mathematical-sciences": {
    researchStatus: "Deep v1",
    oneLineReality:
      "Mathematical Sciences is powerful but abstract; the payoff comes when students connect proof, modeling, statistics, computing, and a career direction.",
    bottomLine: {
      recommendation:
        "Choose Math/Stats if you like abstraction, proof, modeling, or uncertainty and you are willing to pair the degree with a career lane.",
      safestPath: "Add coding, statistics, data, finance, actuarial exams, teaching certification, research, or CS so employers can see what your math is for.",
    },
    salaryMedian: "$121,680 / $103,300",
    salaryContext: "BLS May 2024 median pay: mathematicians $121,680 and statisticians $103,300. Data science and actuarial paths have separate salary/outlook signals.",
    jobOutlook: "8% growth",
    weeklyHoursRange: "35-55 hrs/wk",
    crunchWeekRange: "Problem-set spikes",
    hardestClasses: ["Real analysis", "Abstract algebra", "Topology", "Probability theory", "Mathematical statistics", "Stochastic processes", "Numerical analysis"],
    bachelorJobClarity: "Medium",
    gradSchoolPressure: "Medium-high",
    satisfactionSignal: "CareerExplorer reports mathematicians at 3.6/5 happiness and statisticians around 3.2/5; survey-based.",
    earlyCareerSignal: "Recent directional reporting lists mathematics around $70k early-career; older proxy lists $59k early and $88k mid-career.",
    underemploymentSignal: "Older proxy around 30.7% underemployment and 52.4% graduate-degree share; needs current validation.",
    mathIntensity: 5,
    codingIntensity: 3,
    labIntensity: 1,
    projectIntensity: 3,
    writingIntensity: 4,
    bestForSnapshot: "Students who like abstraction, patterns, modeling, proof, data, finance, or statistics.",
    watchOutSnapshot: "The degree gets much stronger when paired with coding, statistics, finance, education, or a domain.",
    firstYearVibe: "Calculus and linear-algebra readiness, then a shift from procedures to proofs, models, and explanation.",
    studentMisconceptions: [
      "College math is not only harder calculus; proofs change the game.",
      "A math degree is not impractical, but students need an application lane.",
      "Fast arithmetic matters much less than clear reasoning.",
    ],
    commonCareerPaths: ["Data analyst", "Statistician", "Actuary", "Quantitative analyst", "Operations research", "Teaching", "Graduate research"],
    normalWeek: ["Proof or problem sets", "Calculus/linear algebra/statistics practice", "Coding or data work if on an applied track", "Time spent stuck and rewriting explanations"],
    crunchWeek: ["One proof consumes hours", "Probability/statistics exams", "Project deadlines for data/applied classes", "Actuarial/interview/research prep added on top"],
    difficultyByYear: [
      { year: "First year", reality: "Calculus, linear algebra, intro programming or stats; still looks familiar to strong high-school math students." },
      { year: "Sophomore/junior", reality: "Proof-based courses, real analysis, abstract algebra, probability, and mathematical statistics change the game." },
      { year: "Senior", reality: "The major pays off when paired with a visible lane: data, actuarial, finance, teaching, research, software, or grad school." },
    ],
    bachelorRoles: ["Data analyst", "Actuarial analyst", "Business analyst", "Financial analyst", "Operations analyst", "Software engineer if coding is strong", "Teacher with certification"],
    gradSchoolRoles: ["Academic mathematician", "Research statistician", "Biostatistician", "Advanced quant research", "ML research scientist", "Professor"],
    employabilityMoves: ["Learn Python or R", "Learn SQL", "Build statistics/probability depth", "Do applied projects", "Choose actuarial/data/finance/teaching/software/research lane"],
    wishIKnew: {
      repeatedAdvice: ["Learn proofs early.", "Learn coding even if you love pure math.", "Take statistics/probability seriously.", "Pick a career track before senior year."],
      repeatedRegrets: ["Pure math can feel vague to employers without applied proof.", "Proof shock can hit students who were great at calculus.", "Coding outside class may be necessary."],
      repeatedMisconceptions: ["Math means teacher/professor only.", "Stats is easier math.", "Pure math alone is automatically enough for industry."],
    },
    comparisons: [
      { title: "Math vs Statistics", chooseThis: "Choose Math for broader proof, structure, abstraction, and modeling.", chooseOther: "Choose Statistics for data, inference, uncertainty, experiment design, and applied modeling.", commonMistake: "Assuming statistics is just easier math." },
      { title: "Math vs Data Science", chooseThis: "Choose Math for deeper theory and flexibility.", chooseOther: "Choose Data Science for applied tooling, coding, pipelines, and job-facing projects sooner.", commonMistake: "Avoiding applied projects while expecting data-science outcomes." },
      { title: "Statistics vs Data Science", chooseThis: "Choose Statistics for inference, uncertainty, and study design.", chooseOther: "Choose Data Science for coding, ML tooling, data engineering, and product analytics.", commonMistake: "Thinking data science is just statistics renamed." },
      { title: "Math vs Computer Science", chooseThis: "Choose Math for proof, modeling, theory, and abstraction.", chooseOther: "Choose CS for algorithms, software, systems, and building computational tools.", commonMistake: "Refusing to code while wanting tech/data jobs." },
    ],
    prepPlan: [
      { week: "Week 1", focus: "Math base", actions: "Review algebra, trig, functions, calculus, and basic probability." },
      { week: "Week 2", focus: "Proof/coding tools", actions: "Start intro proof writing, Python, and either R or SQL." },
      { week: "Week 3", focus: "Applied mini project", actions: "Analyze a small dataset, write a proof exercise set, or model a simple process." },
      { week: "Week 4", focus: "Career lane", actions: "Compare actuarial, data science, finance, teaching, software, operations research, and grad school." },
    ],
    evidence: {
      hardData: ["BLS mathematician/statistician pay/outlook", "BLS data scientist and actuary related paths", "Older major-outcome proxy"],
      curriculum: ["MIT Math", "Berkeley Math", "Clemson degree/department/catalog links"],
      anecdotal: ["Reddit math/stat hard-class discussions", "YouTube math/stat wish-I-knew themes"],
      confidentClaims: ["Proofs are a major transition", "Coding/statistics/applied projects improve industry clarity", "Career path can be vague without a lane"],
      variesBySchool: ["Proof timing", "Stats/data science integration", "Actuarial support", "Applied math tracks"],
    },
    missingInfo: ["Current NY Fed-style math/stat outcome data", "Clemson-specific pathways and placement", "Student satisfaction by school", "Exact split between math and statistics tracks"],
    sourceLinks: [
      { label: "BLS: Mathematicians and Statisticians", href: "https://www.bls.gov/ooh/math/mathematicians-and-statisticians.htm", type: "career facts" },
      { label: "O*NET: Mathematicians", href: "https://www.onetonline.org/link/summary/15-2021.00", type: "career facts" },
      { label: "Clemson Mathematical Sciences degree", href: "https://www.clemson.edu/degrees/mathematical-sciences", type: "official" },
    ],
    bestFor: [
      "Students who like abstraction, patterns, logic, modeling, statistics, finance, data, teaching, or research.",
      "Students who enjoy sitting with hard problems longer than one homework attempt.",
      "Students willing to pair math with computing, statistics, economics, science, or education.",
    ],
    mayStruggleIf: [
      "You like calculator math but dislike proofs or abstract reasoning.",
      "You want a single obvious job title without shaping your path.",
      "You avoid coding, statistics, communication, or applied projects.",
    ],
    firstYearReality:
      "The early year often looks like calculus, linear algebra readiness, programming or statistics exposure, and learning that college math is about reasoning, not just procedures. The transition to proofs can be the real identity check.",
    weeklyLoad:
      "Workload depends on problem difficulty more than page count. One proof or modeling problem can take a long time because the work is thinking, revising, and explaining.",
    classTexture: [
      "Calculus builds continuous-change foundations.",
      "Linear algebra becomes essential for data, computing, physics, engineering, and applied math.",
      "Proof-based courses train logic and precision.",
      "Statistics, modeling, optimization, and computing create practical career bridges.",
    ],
    hardParts: [
      "The major can feel invisible to employers unless students add applied context.",
      "Proofs require a different study style from procedural math.",
      "Students should choose a track: data, actuarial, teaching, applied math, finance, research, or computing.",
    ],
    prepareBeforeCollege: [
      "Review calculus foundations and algebra fluency.",
      "Try basic Python or R so applied math and data paths open earlier.",
      "Practice writing explanations, not just answers.",
      "Explore careers early: actuarial, analytics, quantitative finance, teaching, research, operations, or graduate school.",
    ],
    careerNotes: [
      "Common paths include data analyst, statistician, actuary, quantitative analyst, operations research, teaching, software/data roles, and graduate research.",
      "Math becomes more career-legible when paired with statistics, coding, finance, education, science, or engineering applications.",
      "Internships and projects should show how the student used math to answer a real question.",
    ],
    graduateSchoolFit:
      "Strong fit for advanced math, statistics, data science, operations research, economics, physics, finance, and teaching pathways. Graduate school can matter more for research or specialized quantitative roles.",
    commonMisconceptions: [
      "College math is not only harder calculus; proofs and abstraction change the game.",
      "A math degree is not automatically impractical, but students need to build an application lane.",
      "Being fast at arithmetic is much less important than reasoning clearly.",
    ],
    faq: [
      {
        question: "What jobs can math majors actually get?",
        answer:
          "Math majors often move into data, actuarial work, statistics, finance, operations, teaching, software-adjacent roles, or graduate study, especially when paired with coding or applied projects.",
      },
      {
        question: "How is college math different?",
        answer:
          "It becomes more about why statements are true, how models work, and how to communicate reasoning. Proofs can be a major shift.",
      },
      {
        question: "What should I add to the degree?",
        answer:
          "Add coding, statistics, internships, tutoring/teaching, research, finance, or domain projects so the math has a visible direction.",
      },
    ],
    usefulLinks: [
      { label: "Clemson Mathematical Sciences degree", href: "https://www.clemson.edu/degrees/mathematical-sciences", type: "official" },
      { label: "Clemson School of Mathematical and Statistical Sciences", href: "https://www.clemson.edu/science/academics/departments/mathstat/", type: "official" },
      clemsonCatalog,
      { label: "BLS: Mathematicians and Statisticians", href: "https://www.bls.gov/ooh/math/mathematicians-and-statisticians.htm", type: "career facts" },
      { label: "O*NET: Mathematicians", href: "https://www.onetonline.org/link/summary/15-2021.00", type: "career facts" },
      { label: "O*NET: Statisticians", href: "https://www.onetonline.org/link/summary/15-2041.00", type: "career facts" },
      { label: "3Blue1Brown", href: "https://www.3blue1brown.com/", type: "study resource" },
      { label: "YouTube search: math major advice", href: "https://www.youtube.com/results?search_query=math+major+advice+what+I+wish+I+knew", type: "video search" },
      { label: "YouTube search: first year math major", href: "https://www.youtube.com/results?search_query=first+year+mathematics+major+advice", type: "video search" },
    ],
    researchThemes: [
      "Repeated advice highlights the transition from calculation to proof and abstraction.",
      "Career advice consistently recommends pairing math with coding, statistics, finance, education, or domain projects.",
      "Student explainers often warn that a math major needs direction-building outside the transcript.",
    ],
  },
};

export const sharedResearchLinks: MajorResourceLink[] = [
  bigFutureMajors,
  collegeScorecard,
  { label: "CareerExplorer degrees", href: "https://www.careerexplorer.com/degrees/", type: "career facts" },
  { label: "UCAS subjects", href: "https://www.ucas.com/explore/subjects", type: "career facts" },
  { label: "Prospects degree guides", href: "https://www.prospects.ac.uk/careers-advice/what-can-i-do-with-my-degree/", type: "career facts" },
  { label: "YouTube search: how to choose a STEM major", href: "https://www.youtube.com/results?search_query=how+to+choose+a+STEM+major+college+advice", type: "video search" },
];
