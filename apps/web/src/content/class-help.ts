/**
 * Clemson classes and free help for each one.
 * Class numbers and names checked against Clemson's curriculum sheets, December 2026.
 */
export interface ClassHelp {
  code: string;
  title: string;
  /** What the class covers. Only for search: students know their classes, so the page doesn't repeat it. */
  covers: string;
  year: 1 | 2 | 3 | 4;
  /** Extra words people search with. */
  also: string;
  links: readonly { label: string; href: string; type: "Notes" | "Video" | "Practice" | "Clemson" }[];
}

export const classHelp: readonly ClassHelp[] = [
  {
    code: "MATH 1060", title: "Calculus of One Variable I", covers: "Limits, derivatives and what you use them for.", year: 1, also: "calc 1 engineering",
    links: [
      { type: "Notes", label: "OpenStax Calculus Volume 1", href: "https://openstax.org/details/books/calculus-volume-1" },
      { type: "Video", label: "Khan Academy Calculus 1", href: "https://www.khanacademy.org/math/calculus-1" },
      { type: "Practice", label: "Paul’s Online Math Notes", href: "https://tutorial.math.lamar.edu/" },
    ],
  },
  {
    code: "PHYS 1220", title: "Physics with Calculus I", covers: "Motion, vectors, forces, energy and momentum.", year: 1, also: "mechanics engineering",
    links: [
      { type: "Notes", label: "OpenStax University Physics Volume 1", href: "https://openstax.org/details/books/university-physics-volume-1" },
      { type: "Video", label: "MIT Classical Mechanics", href: "https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/" },
      { type: "Practice", label: "Khan Academy Physics", href: "https://www.khanacademy.org/science/physics" },
    ],
  },
  {
    code: "CH 1010", title: "General Chemistry", covers: "Stoichiometry, bonding, equilibrium, acids and bases.", year: 1, also: "chem 101 engineering",
    links: [
      { type: "Notes", label: "OpenStax Chemistry 2e", href: "https://openstax.org/details/books/chemistry-2e" },
      { type: "Video", label: "Khan Academy Chemistry", href: "https://www.khanacademy.org/science/chemistry" },
    ],
  },
  {
    code: "BIOL 1030 / 1040", title: "General Biology I and II", covers: "Cells, genetics, evolution and ecology.", year: 1, also: "bio biology premed",
    links: [
      { type: "Notes", label: "OpenStax Biology 2e", href: "https://openstax.org/details/books/biology-2e" },
      { type: "Video", label: "Khan Academy Biology", href: "https://www.khanacademy.org/science/biology" },
    ],
  },
  {
    code: "CPSC 1010 / 1020", title: "Computer Science I and II", covers: "Variables, loops, functions, debugging and memory.", year: 1, also: "programming coding cs c",
    links: [
      { type: "Video", label: "Harvard’s CS50, week by week", href: "https://cs50.harvard.edu/x/weeks/" },
      { type: "Practice", label: "freeCodeCamp", href: "https://www.freecodecamp.org/learn" },
    ],
  },
  {
    code: "ENGR 1020", title: "Engineering Disciplines and Skills", covers: "Teamwork, design projects and picking an engineering major.", year: 1, also: "general engineering",
    links: [
      { type: "Clemson", label: "PEER and WISE mentors", href: "https://www.clemson.edu/cecas/departments/peer-wise/" },
      { type: "Clemson", label: "Clemson’s engineering majors", href: "https://www.clemson.edu/cecas/" },
    ],
  },
  {
    code: "PHYS 2210", title: "Physics with Calculus II", covers: "Electric fields, circuits, magnetism and waves.", year: 2, also: "electricity magnetism e&m",
    links: [
      { type: "Notes", label: "OpenStax University Physics Volume 2", href: "https://openstax.org/details/books/university-physics-volume-2" },
      { type: "Practice", label: "Khan Academy Physics", href: "https://www.khanacademy.org/science/physics" },
    ],
  },
  {
    code: "MATH 3110", title: "Linear Algebra", covers: "Vectors, matrices, linear transformations and eigenvalues.", year: 2, also: "math",
    links: [
      { type: "Notes", label: "Interactive Linear Algebra", href: "https://textbooks.math.gatech.edu/ila/" },
      { type: "Video", label: "Essence of Linear Algebra, 3Blue1Brown", href: "https://www.3blue1brown.com/topics/linear-algebra" },
      { type: "Video", label: "MIT Linear Algebra", href: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/" },
    ],
  },
  {
    code: "CH 2230 / 2240", title: "Organic Chemistry", covers: "Mechanisms, functional groups, synthesis and spectroscopy.", year: 2, also: "orgo ochem premed",
    links: [
      { type: "Notes", label: "LibreTexts Organic Chemistry", href: "https://chem.libretexts.org/Bookshelves/Organic_Chemistry" },
      { type: "Video", label: "The Organic Chemistry Tutor", href: "https://www.youtube.com/@TheOrganicChemistryTutor" },
    ],
  },
  {
    code: "CPSC 2120", title: "Algorithms and Data Structures", covers: "Lists, trees, graphs, hashing, sorting and run time.", year: 2, also: "computer science coding cs dsa",
    links: [
      { type: "Notes", label: "OpenDSA", href: "https://opendsa-server.cs.vt.edu/" },
      { type: "Practice", label: "VisuAlgo, which animates each algorithm", href: "https://visualgo.net/en" },
    ],
  },
  {
    code: "CE 2010 / ME 2050", title: "Statics", covers: "Free-body diagrams, equilibrium, trusses and centroids.", year: 2, also: "civil mechanical engineering",
    links: [
      { type: "Notes", label: "Engineering Statics", href: "https://engineeringstatics.org/" },
      { type: "Video", label: "Jeff Hanson’s lectures", href: "https://www.youtube.com/@1234jhanson" },
      { type: "Practice", label: "Mechanics Map", href: "https://mechanicsmap.psu.edu/" },
    ],
  },
  {
    code: "CE 2080 / ME 2060", title: "Dynamics", covers: "Motion, forces, work, energy, impulse and momentum.", year: 2, also: "civil mechanical engineering",
    links: [
      { type: "Notes", label: "Mechanics Map", href: "https://mechanicsmap.psu.edu/" },
      { type: "Video", label: "MIT Engineering Dynamics", href: "https://ocw.mit.edu/courses/2-003sc-engineering-dynamics-fall-2011/" },
      { type: "Video", label: "Jeff Hanson’s lectures", href: "https://www.youtube.com/@1234jhanson" },
    ],
  },
  {
    code: "ECE 2020", title: "Electric Circuits I", covers: "Kirchhoff’s laws, Thevenin and Norton, and transients.", year: 2, also: "electrical engineering circuits",
    links: [
      { type: "Notes", label: "All About Circuits textbook", href: "https://www.allaboutcircuits.com/textbook/" },
      { type: "Notes", label: "MIT Circuits and Electronics", href: "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/" },
      { type: "Practice", label: "CircuitLab simulator", href: "https://www.circuitlab.com/" },
    ],
  },
  {
    code: "CHE 2110", title: "Mass and Energy Balances", covers: "Process diagrams, units, conservation laws and recycle streams.", year: 2, also: "chemical engineering cheme material",
    links: [
      { type: "Notes", label: "LibreTexts Chemical Engineering", href: "https://eng.libretexts.org/Bookshelves/Chemical_Engineering" },
      { type: "Video", label: "LearnChemE", href: "https://learncheme.com/" },
    ],
  },
  {
    code: "ME 3030", title: "Thermodynamics", covers: "Properties, the first and second laws, engines and refrigeration.", year: 3, also: "mechanical engineering thermo heat",
    links: [
      { type: "Notes", label: "Introduction to Engineering Thermodynamics", href: "https://eng.libretexts.org/Bookshelves/Mechanical_Engineering/Introduction_to_Engineering_Thermodynamics_(Yan)" },
      { type: "Practice", label: "LearnChemE thermodynamics", href: "https://learncheme.com/" },
    ],
  },
  {
    code: "ECE 3300", title: "Signals, Systems and Transforms", covers: "Fourier and Laplace transforms, and frequency response.", year: 3, also: "electrical computer engineering",
    links: [
      { type: "Video", label: "MIT Signals and Systems", href: "https://ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011/" },
      { type: "Video", label: "Fourier transforms, 3Blue1Brown", href: "https://www.3blue1brown.com/topics/fourier-transforms" },
    ],
  },
  {
    code: "CE 3010", title: "Structural Analysis", covers: "Support reactions, internal forces, deflection and influence lines.", year: 3, also: "civil engineering structures",
    links: [
      { type: "Notes", label: "LibreTexts Civil Engineering", href: "https://eng.libretexts.org/Bookshelves/Civil_Engineering" },
      { type: "Notes", label: "Engineering Statics, for the basics", href: "https://engineeringstatics.org/" },
    ],
  },
  {
    code: "BIOE 3020 / 3200", title: "Biomaterials and Biomechanics", covers: "How materials behave in the body, and how the body carries load.", year: 3, also: "bioengineering biomedical engineering",
    links: [
      { type: "Notes", label: "MIT biological engineering courses", href: "https://ocw.mit.edu/search/?d=Biological%20Engineering" },
      { type: "Clemson", label: "Clemson Bioengineering", href: "https://www.clemson.edu/cecas/departments/bioe/" },
    ],
  },
  {
    code: "ME 4010 / 4020", title: "Senior Design", covers: "A two-semester design project with an outside sponsor.", year: 4, also: "mechanical engineering capstone",
    links: [
      { type: "Clemson", label: "How Clemson’s senior design works", href: "https://www.clemson.edu/cecas/departments/me/academics/undergraduate/bs-degree.html" },
      { type: "Clemson", label: "Career Center", href: "https://career.clemson.edu/" },
    ],
  },
];
