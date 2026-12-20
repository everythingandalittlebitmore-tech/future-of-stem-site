export interface MajorCurriculumLink {
  label: string;
  href: string;
}

export interface MajorProgramSnapshot {
  clemsonSlug: string;
  officialName: string;
  programPageUrl: string;
  description: string;
  curriculumLinks: MajorCurriculumLink[];
}

export const majorProgramSnapshotRelease = {
  sourceId: "clemson-program-finder-2026",
  sourceFields: ["programIntro", "programWYS", "programCurriculum"],
  verifiedAt: "2026-08-11",
  reviewBy: "2027-02-11",
} as const;

const majorProgramDescriptionExtensions: Partial<Record<string, string>> = {
  "electrical-engineering": "The sequence builds toward progressively advanced technical courses.",
  "computer-information-systems": "Applied projects connect these subjects.",
  "mechanical-engineering": "The sequence also builds a broad engineering foundation.",
  "chemical-engineering": "Laboratories and design projects connect these ideas.",
  bioengineering: "Design work connects these areas around human needs.",
  "environmental-engineering": "Laboratory and design work connect these areas.",
  "industrial-engineering": "Coursework also considers safety and decision-making.",
  "materials-science-engineering": "Laboratory work connects these relationships to design choices.",
  microbiology: "Laboratory practice remains central throughout the program.",
  chemistry: "Laboratory practice develops careful measurement and scientific judgment.",
  "biological-sciences": "Laboratories and fieldwork reinforce these foundations.",
  physics: "Laboratory and computational work support this progression.",
  geology: "Field experience connects observations with Earth-system questions.",
  "mathematical-sciences": "Students develop proofs alongside computational and statistical methods.",
};

export function getMajorProgramDescription(majorId: string) {
  const snapshot = majorProgramSnapshots[majorId];
  if (!snapshot) return undefined;
  const extension = majorProgramDescriptionExtensions[majorId];
  return extension ? `${snapshot.description} ${extension}` : snapshot.description;
}

export const majorProgramSnapshots: Record<string, MajorProgramSnapshot> = {
  "computer-science": {
    clemsonSlug: "computer-science",
    officialName: "Computer Science",
    programPageUrl: "https://www.clemson.edu/degrees/computer-science",
    description:
      "Computer Science studies how software, algorithms, data, and computing systems solve problems. Clemson offers both B.A. and B.S. routes, with the B.S. emphasizing technical computing and mathematics. Students learn through programming, systems work, and project-based courses while choosing topics such as security, graphics, networking, or artificial intelligence.",
    curriculumLinks: [
      { label: "Computer Science, B.A.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16776&returnto=1997" },
      { label: "Computer Science, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16777&returnto=1997" },
    ],
  },
  "computer-information-systems": {
    clemsonSlug: "computer-information-systems",
    officialName: "Computer Information Systems",
    programPageUrl: "https://www.clemson.edu/degrees/computer-information-systems",
    description:
      "Computer Information Systems combines computing with organizational and business problems. Students build software foundations, then study systems analysis, databases, networking, and applied technology. The program emphasizes using computing tools in practical environments, making it distinct from Clemson’s more theory- and mathematics-focused Computer Science options.",
    curriculumLinks: [
      { label: "Computer Information Systems, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16775&returnto=1997" },
    ],
  },
  "computer-engineering": {
    clemsonSlug: "computer-engineering",
    officialName: "Computer Engineering",
    programPageUrl: "https://www.clemson.edu/degrees/computer-engineering",
    description:
      "Computer Engineering connects electrical engineering with computer science. Students study circuits, digital logic, programming, computer architecture, and embedded systems. Labs and design projects show how hardware and software work together inside devices. The program suits students who want to build computing systems close to the physical machine.",
    curriculumLinks: [
      { label: "Computer Engineering, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16774&returnto=1997" },
    ],
  },
  "electrical-engineering": {
    clemsonSlug: "electrical-engineering",
    officialName: "Electrical Engineering",
    programPageUrl: "https://www.clemson.edu/degrees/electrical-engineering",
    description:
      "Electrical Engineering applies physics and mathematics to electricity, electronics, signals, and energy systems. Students combine analytical coursework with laboratory and design work. Clemson’s curriculum introduces circuits, electromagnetics, controls, communications, and power. The major supports exploration across technologies that move energy, information, or both.",
    curriculumLinks: [
      { label: "Electrical Engineering, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16778&returnto=1997" },
    ],
  },
  "mechanical-engineering": {
    clemsonSlug: "mechanical-engineering",
    officialName: "Mechanical Engineering",
    programPageUrl: "https://www.clemson.edu/degrees/mechanical-engineering",
    description:
      "Mechanical Engineering examines forces, motion, energy, materials, and thermal systems. Students use calculus, physics, computer-aided design, laboratories, and team projects to analyze physical products and processes. Clemson’s program spans design, manufacturing, transportation, energy, and other applications, giving students several directions for advanced coursework.",
    curriculumLinks: [
      { label: "Mechanical Engineering, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16785&returnto=1997" },
    ],
  },
  "civil-engineering": {
    clemsonSlug: "civil-engineering",
    officialName: "Civil Engineering",
    programPageUrl: "https://www.clemson.edu/degrees/civil-engineering",
    description:
      "Civil Engineering focuses on infrastructure that communities rely on, including structures, transportation, water, and construction systems. Students combine mathematics and mechanics with design, materials, field measurements, and project work. Clemson’s curriculum introduces several civil specialties while emphasizing sustainable and resilient solutions for the built environment.",
    curriculumLinks: [
      { label: "Civil Engineering, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16773&returnto=1997" },
    ],
  },
  "chemical-engineering": {
    clemsonSlug: "chemical-engineering",
    officialName: "Chemical Engineering",
    programPageUrl: "https://www.clemson.edu/degrees/chemical-engineering",
    description:
      "Chemical Engineering uses chemistry, physics, mathematics, and biology to design processes that transform materials. Students study material balances, thermodynamics, transport, reactions, and process control. Clemson connects this technical foundation with applications in manufacturing, energy, environmental protection, biotechnology, and health-related research.",
    curriculumLinks: [
      { label: "Chemical Engineering, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16772&returnto=1997" },
    ],
  },
  bioengineering: {
    clemsonSlug: "biomedical-engineering",
    officialName: "Biomedical Engineering",
    programPageUrl: "https://www.clemson.edu/degrees/biomedical-engineering",
    description:
      "Biomedical Engineering applies engineering methods to biology, medicine, and human health. Students combine mathematics, physical science, life science, laboratories, and design projects. Clemson offers bioelectrical and biomaterials concentrations, allowing students to examine medical devices, biological materials, instrumentation, and other health-focused technologies.",
    curriculumLinks: [
      { label: "Biomedical Engineering: Bioelectrical Concentration, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16768&returnto=1997" },
      { label: "Biomedical Engineering: Biomaterials Concentration, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16769&returnto=1997" },
    ],
  },
  "environmental-engineering": {
    clemsonSlug: "environmental-engineering",
    officialName: "Environmental Engineering",
    programPageUrl: "https://www.clemson.edu/degrees/environmental-engineering",
    description:
      "Environmental Engineering applies engineering and science to water, air, waste, public health, and environmental restoration. Students study chemistry, biology, fluid systems, treatment processes, and design. Clemson’s program emphasizes practical approaches to pollution prevention, resource protection, and healthier, more sustainable communities.",
    curriculumLinks: [
      { label: "Environmental Engineering, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16779&returnto=1997" },
    ],
  },
  "industrial-engineering": {
    clemsonSlug: "industrial-engineering",
    officialName: "Industrial Engineering",
    programPageUrl: "https://www.clemson.edu/degrees/industrial-engineering",
    description:
      "Industrial Engineering improves systems involving people, information, machines, and resources. Students use mathematics, statistics, computing, optimization, and human-factors methods to study how work gets done. Clemson’s program combines analytical modeling with applied projects and offers an additional computing emphasis for deeper technical study.",
    curriculumLinks: [
      { label: "Industrial Engineering, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16783&returnto=1997" },
      { label: "Industrial Engineering: Computing Emphasis, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16820&returnto=1997" },
    ],
  },
  "materials-science-engineering": {
    clemsonSlug: "materials-science-engineering",
    officialName: "Materials Science and Engineering",
    programPageUrl: "https://www.clemson.edu/degrees/materials-science-engineering",
    description:
      "Materials Science and Engineering studies how a material’s structure controls its properties and performance. Students examine metals, ceramics, polymers, composites, and emerging materials through science, engineering, laboratories, and design. Clemson’s program connects material selection, processing, testing, and production across many technical applications.",
    curriculumLinks: [
      { label: "Materials Science and Engineering, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16784&returnto=1997" },
    ],
  },
  "biological-sciences": {
    clemsonSlug: "biological-sciences",
    officialName: "Biological Sciences",
    programPageUrl: "https://www.clemson.edu/degrees/biological-sciences",
    description:
      "Biological Sciences examines living systems from cells and organisms to populations and ecosystems. Students build foundations in biology, chemistry, mathematics, and laboratory methods, then select advanced topics. Clemson offers B.A. and B.S. routes that support different combinations of scientific depth, breadth, and complementary study.",
    curriculumLinks: [
      { label: "Biological Sciences, B.A.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16798&returnto=1999" },
      { label: "Biological Sciences, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16799&returnto=1999" },
    ],
  },
  genetics: {
    clemsonSlug: "genetics",
    officialName: "Genetics",
    programPageUrl: "https://www.clemson.edu/degrees/genetics",
    description:
      "Genetics studies inheritance, genes, genomes, and how biological information shapes living systems. Students combine biology, chemistry, mathematics, laboratory work, and data analysis. Clemson’s curriculum builds toward molecular genetics, genomics, and biotechnology while providing a foundation for research or further study in biological and health fields.",
    curriculumLinks: [
      { label: "Genetics, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16802&returnto=1999" },
    ],
  },
  microbiology: {
    clemsonSlug: "microbiology",
    officialName: "Microbiology",
    programPageUrl: "https://www.clemson.edu/degrees/microbiology",
    description:
      "Microbiology investigates bacteria, viruses, fungi, and other microorganisms. Students develop foundations in biology and chemistry before studying microbial genetics, physiology, ecology, immunology, and laboratory methods. Clemson offers a general route and a biomedicine concentration, supporting different combinations of environmental, research, and health-focused study.",
    curriculumLinks: [
      { label: "Microbiology, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16806&returnto=1999" },
      { label: "Microbiology: Biomedicine Concentration, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16807&returnto=1999" },
    ],
  },
  chemistry: {
    clemsonSlug: "chemistry",
    officialName: "Chemistry",
    programPageUrl: "https://www.clemson.edu/degrees/chemistry",
    description:
      "Chemistry studies matter, molecular structure, reactions, and the methods used to measure chemical behavior. Students combine theory with laboratory work in analytical, organic, inorganic, physical, and biological chemistry. Clemson offers B.A. and B.S. paths with different levels of specialization and complementary study.",
    curriculumLinks: [
      { label: "Chemistry, B.A.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16800&returnto=1999" },
      { label: "Chemistry, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16801&returnto=1999" },
    ],
  },
  physics: {
    clemsonSlug: "physics",
    officialName: "Physics",
    programPageUrl: "https://www.clemson.edu/degrees/physics",
    description:
      "Physics uses mathematics, experiments, and computation to study matter, energy, motion, and fundamental interactions. Students develop analytical and laboratory skills before choosing advanced topics. Clemson offers B.A., standard B.S., and interdisciplinary B.S. routes, allowing different balances of physics depth and complementary study.",
    curriculumLinks: [
      { label: "Physics, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16809&returnto=1999" },
      { label: "Physics: Interdisciplinary Emphasis, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16811&returnto=1999" },
      { label: "Physics, B.A.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16808&returnto=1999" },
    ],
  },
  geology: {
    clemsonSlug: "geology",
    officialName: "Geology",
    programPageUrl: "https://www.clemson.edu/degrees/geology",
    description:
      "Geology studies Earth’s materials, history, water, hazards, and changing surface. Students combine classroom science with laboratories, maps, data, and field investigation. Clemson offers a general B.S. plus environmental science and hydrogeology concentrations, allowing focused study of environmental systems or groundwater.",
    curriculumLinks: [
      { label: "Geology, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16780" },
      { label: "Geology: Environmental Science Concentration, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16781&returnto=1997" },
      { label: "Geology: Hydrogeology Concentration, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16782&returnto=1997" },
    ],
  },
  "mathematical-sciences": {
    clemsonSlug: "mathematical-sciences",
    officialName: "Mathematical Sciences",
    programPageUrl: "https://www.clemson.edu/degrees/mathematical-sciences",
    description:
      "Mathematical Sciences develops abstract reasoning, quantitative modeling, and methods for analyzing complex problems. Students study calculus, algebra, probability, statistics, computation, and advanced mathematical topics. Clemson offers B.A., B.S., and biology-concentration routes that support different combinations of theory, applications, computing, and interdisciplinary work.",
    curriculumLinks: [
      { label: "Mathematical Sciences, B.A.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16803&returnto=1999" },
      { label: "Mathematical Sciences, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16804&returnto=1999" },
      { label: "Mathematical Sciences: Biology Concentration, B.S.", href: "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16805&returnto=1999" },
    ],
  },
};
