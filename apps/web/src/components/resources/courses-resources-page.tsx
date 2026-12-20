"use client";

import { useMemo, useState } from "react";
import { Check, ExternalLink, Search, X } from "lucide-react";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { hierarchyForPath } from "@/lib/site-hierarchy";
import { cn } from "@/lib/utils";

type TopicId = "engineering" | "computer-science" | "life-sciences" | "physical-sciences" | "mathematics";
type FeatureId = "videos" | "notes" | "practice" | "official" | "advising";

type Topic = {
  id: TopicId;
  label: string;
  description: string;
};

type Track = {
  id: string;
  topicId: TopicId;
  label: string;
  description: string;
  specialties: string[];
};

type CourseItem = {
  id: string;
  trackId: string;
  year: "Year 1" | "Year 2" | "Year 3" | "Year 4";
  term: string;
  code: string;
  title: string;
  level: "Foundation" | "Core" | "Major Core" | "Advanced";
  features: FeatureId[];
  summary: string;
  resources: {
    label: string;
    href: string;
    type: "Video" | "Notes" | "Practice" | "Official";
  }[];
};

type MajorResource = {
  id: string;
  trackIds: string[];
  title: string;
  group: "Clemson" | "Planning" | "Career" | "Study";
  summary: string;
  href: string;
};

const topics: Topic[] = [
  {
    id: "engineering",
    label: "Engineering",
    description: "First-year engineering, major-specific core classes, and CECAS support.",
  },
  {
    id: "computer-science",
    label: "Computer Science",
    description: "Programming, discrete math, systems, data structures, and software resources.",
  },
  {
    id: "life-sciences",
    label: "Life Sciences",
    description: "Biology, chemistry, lab prep, pre-health resources, and research support.",
  },
  {
    id: "physical-sciences",
    label: "Physical Sciences",
    description: "Physics, chemistry, astronomy-style foundations, and problem-solving practice.",
  },
  {
    id: "mathematics",
    label: "Mathematics",
    description: "Calculus, linear algebra, statistics, modeling, and proof-heavy courses.",
  },
];

const tracks: Track[] = [
  {
    id: "mechanical-engineering",
    topicId: "engineering",
    label: "Mechanical Engineering",
    description: "Calculus, physics, statics, dynamics, thermo, fluids, design, and controls.",
    specialties: ["Design", "Thermodynamics", "Fluids", "Controls"],
  },
  {
    id: "electrical-engineering",
    topicId: "engineering",
    label: "Electrical Engineering",
    description: "Circuits, electronics, signals, embedded systems, power, and electromagnetics.",
    specialties: ["Circuits", "Signals", "Power", "Embedded"],
  },
  {
    id: "civil-engineering",
    topicId: "engineering",
    label: "Civil Engineering",
    description: "Statics, materials, surveying, structures, transportation, and environmental systems.",
    specialties: ["Structures", "Materials", "Transportation", "Water"],
  },
  {
    id: "chemical-engineering",
    topicId: "engineering",
    label: "Chemical Engineering",
    description: "Chemistry, transport, thermodynamics, material balance, and process design.",
    specialties: ["Transport", "Thermo", "Process Design", "Materials"],
  },
  {
    id: "bioengineering",
    topicId: "engineering",
    label: "Bioengineering",
    description: "Biology, chemistry, mechanics, biomaterials, instrumentation, and design.",
    specialties: ["Biomaterials", "Biomechanics", "Instrumentation", "Design"],
  },
  {
    id: "computer-science-bs",
    topicId: "computer-science",
    label: "Computer Science B.S.",
    description: "Programming, discrete structures, data structures, algorithms, systems, and electives.",
    specialties: ["Programming", "Systems", "AI", "Software"],
  },
  {
    id: "biology-bs",
    topicId: "life-sciences",
    label: "Biological Sciences",
    description: "Intro biology, chemistry, genetics, organic chemistry, ecology, and research skills.",
    specialties: ["Cells", "Genetics", "Ecology", "Pre-health"],
  },
  {
    id: "chemistry-bs",
    topicId: "physical-sciences",
    label: "Chemistry",
    description: "General chemistry, organic, analytical, physical chemistry, and lab technique.",
    specialties: ["Organic", "Analytical", "Physical", "Lab"],
  },
  {
    id: "physics-bs",
    topicId: "physical-sciences",
    label: "Physics",
    description: "Mechanics, electricity, modern physics, math methods, and computational tools.",
    specialties: ["Mechanics", "E&M", "Modern", "Computation"],
  },
  {
    id: "math-bs",
    topicId: "mathematics",
    label: "Mathematics",
    description: "Calculus, proofs, linear algebra, differential equations, statistics, and modeling.",
    specialties: ["Calculus", "Proofs", "Linear Algebra", "Statistics"],
  },
];

const sharedFirstYearEngineering: CourseItem[] = [
  {
    id: "engr-1020",
    trackId: "shared",
    year: "Year 1",
    term: "Fall or Spring",
    code: "ENGR 1020",
    title: "Engineering Disciplines and Skills",
    level: "Foundation",
    features: ["official", "advising", "notes"],
    summary: "The starting point for exploring engineering majors, design thinking, teamwork, and Clemson CECAS paths.",
    resources: [
      { label: "Clemson Engineering", href: "https://www.clemson.edu/cecas/", type: "Official" },
      { label: "PEER/WISE", href: "https://www.clemson.edu/cecas/departments/peer-wise/", type: "Official" },
      { label: "Clemson Degrees", href: "https://degrees.clemson.edu/", type: "Official" },
    ],
  },
  {
    id: "math-1060",
    trackId: "shared",
    year: "Year 1",
    term: "Fall",
    code: "MATH 1060",
    title: "Calculus of One Variable I",
    level: "Foundation",
    features: ["videos", "practice", "notes"],
    summary: "Limits, derivatives, applications, and the habits that make later engineering math less brutal.",
    resources: [
      { label: "OpenStax Calculus 1", href: "https://openstax.org/details/books/calculus-volume-1", type: "Notes" },
      { label: "Paul's Online Notes", href: "https://tutorial.math.lamar.edu/", type: "Practice" },
      { label: "Khan Academy Calculus", href: "https://www.khanacademy.org/math/calculus-1", type: "Video" },
    ],
  },
  {
    id: "ch-1010",
    trackId: "shared",
    year: "Year 1",
    term: "Fall",
    code: "CH 1010",
    title: "General Chemistry",
    level: "Foundation",
    features: ["videos", "notes", "practice"],
    summary: "Stoichiometry, bonding, equilibrium, acids and bases, and lab-adjacent chemistry fundamentals.",
    resources: [
      { label: "OpenStax Chemistry 2e", href: "https://openstax.org/details/books/chemistry-2e", type: "Notes" },
      { label: "Khan Academy Chemistry", href: "https://www.khanacademy.org/science/chemistry", type: "Video" },
      { label: "Clemson ASC", href: "https://www.clemson.edu/asc/", type: "Official" },
    ],
  },
  {
    id: "phys-1220",
    trackId: "shared",
    year: "Year 1",
    term: "Spring",
    code: "PHYS 1220",
    title: "Physics with Calculus I",
    level: "Foundation",
    features: ["videos", "practice", "notes"],
    summary: "Mechanics, vectors, energy, momentum, and the force-diagram practice engineering students keep using.",
    resources: [
      { label: "MIT OCW Classical Mechanics", href: "https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/", type: "Video" },
      { label: "OpenStax University Physics", href: "https://openstax.org/details/books/university-physics-volume-1", type: "Notes" },
      { label: "Khan Academy Physics", href: "https://www.khanacademy.org/science/physics", type: "Practice" },
    ],
  },
];

const courseItems: CourseItem[] = [
  ...sharedFirstYearEngineering.flatMap((course) =>
    ["mechanical-engineering", "electrical-engineering", "civil-engineering", "chemical-engineering", "bioengineering"].map(
      (trackId) => ({ ...course, id: `${course.id}-${trackId}`, trackId }),
    ),
  ),
  {
    id: "me-statics",
    trackId: "mechanical-engineering",
    year: "Year 2",
    term: "Fall",
    code: "CE 2010",
    title: "Statics",
    level: "Core",
    features: ["videos", "practice", "notes"],
    summary: "Free-body diagrams, equilibrium, trusses, centroids, and the mechanics language for ME and civil courses.",
    resources: [
      { label: "Engineering Statics OER", href: "https://engineeringstatics.org/", type: "Notes" },
      { label: "Jeff Hanson Statics", href: "https://www.youtube.com/@1234jhanson", type: "Video" },
      { label: "Clemson ASC", href: "https://www.clemson.edu/asc/", type: "Official" },
    ],
  },
  {
    id: "me-dynamics",
    trackId: "mechanical-engineering",
    year: "Year 2",
    term: "Spring",
    code: "ME 2050",
    title: "Dynamics",
    level: "Core",
    features: ["videos", "practice"],
    summary: "Kinematics, kinetics, work-energy, impulse-momentum, and motion problems that need repeated practice.",
    resources: [
      { label: "MIT OCW Dynamics", href: "https://ocw.mit.edu/courses/2-003sc-engineering-dynamics-fall-2011/", type: "Video" },
      { label: "LibreTexts Dynamics", href: "https://eng.libretexts.org/Bookshelves/Mechanical_Engineering", type: "Notes" },
      { label: "Practice problems", href: "https://engineeringstatics.org/", type: "Practice" },
    ],
  },
  {
    id: "me-thermo",
    trackId: "mechanical-engineering",
    year: "Year 3",
    term: "Fall",
    code: "ME 3030",
    title: "Thermodynamics",
    level: "Major Core",
    features: ["videos", "notes", "practice"],
    summary: "Properties, first and second laws, cycles, engines, refrigeration, and the tables students learn to trust.",
    resources: [
      { label: "Learn Thermodynamics", href: "https://www.learnthermo.com/", type: "Practice" },
      { label: "MIT Thermodynamics", href: "https://ocw.mit.edu/search/?q=thermodynamics", type: "Video" },
      { label: "Engineering LibreTexts", href: "https://eng.libretexts.org/", type: "Notes" },
    ],
  },
  {
    id: "me-design",
    trackId: "mechanical-engineering",
    year: "Year 4",
    term: "Fall/Spring",
    code: "ME 4020",
    title: "Design and capstone prep",
    level: "Advanced",
    features: ["official", "advising", "notes"],
    summary: "Project scoping, design reviews, documentation, testing plans, and portfolio-ready engineering storytelling.",
    resources: [
      { label: "CECAS Career Resources", href: "https://career.clemson.edu/", type: "Official" },
      { label: "Clemson Libraries", href: "https://libraries.clemson.edu/", type: "Official" },
      { label: "Engineering design guides", href: "https://ocw.mit.edu/search/?q=engineering%20design", type: "Notes" },
    ],
  },
  {
    id: "ee-circuits",
    trackId: "electrical-engineering",
    year: "Year 2",
    term: "Fall",
    code: "ECE 2020",
    title: "Circuits I",
    level: "Core",
    features: ["videos", "practice", "notes"],
    summary: "KCL, KVL, Thevenin/Norton equivalents, transient response, and circuit problem patterns.",
    resources: [
      { label: "All About Circuits", href: "https://www.allaboutcircuits.com/textbook/", type: "Notes" },
      { label: "MIT Circuits", href: "https://ocw.mit.edu/search/?q=circuits", type: "Video" },
      { label: "CircuitLab", href: "https://www.circuitlab.com/", type: "Practice" },
    ],
  },
  {
    id: "ee-signals",
    trackId: "electrical-engineering",
    year: "Year 3",
    term: "Fall",
    code: "ECE 3300",
    title: "Signals and systems",
    level: "Major Core",
    features: ["videos", "notes", "practice"],
    summary: "Transforms, systems thinking, frequency response, and the math bridge into controls and communications.",
    resources: [
      { label: "MIT Signals and Systems", href: "https://ocw.mit.edu/search/?q=signals%20and%20systems", type: "Video" },
      { label: "LibreTexts Signals", href: "https://eng.libretexts.org/", type: "Notes" },
      { label: "3Blue1Brown Fourier", href: "https://www.3blue1brown.com/topics/fourier-transforms", type: "Video" },
    ],
  },
  {
    id: "civil-structures",
    trackId: "civil-engineering",
    year: "Year 2",
    term: "Spring",
    code: "CE 3010",
    title: "Structural analysis",
    level: "Core",
    features: ["videos", "practice", "notes"],
    summary: "Internal forces, deflection, influence lines, and structural reasoning after statics.",
    resources: [
      { label: "Engineering Statics OER", href: "https://engineeringstatics.org/", type: "Practice" },
      { label: "LibreTexts Structures", href: "https://eng.libretexts.org/", type: "Notes" },
      { label: "Clemson Libraries", href: "https://libraries.clemson.edu/", type: "Official" },
    ],
  },
  {
    id: "chem-material-balance",
    trackId: "chemical-engineering",
    year: "Year 2",
    term: "Fall",
    code: "CHE 2200",
    title: "Material and energy balances",
    level: "Core",
    features: ["videos", "practice", "notes"],
    summary: "Process diagrams, units, conservation laws, recycle streams, and the first big ChemE problem-solving jump.",
    resources: [
      { label: "LearnChemE", href: "https://learncheme.com/", type: "Video" },
      { label: "LibreTexts Chemical Engineering", href: "https://eng.libretexts.org/Bookshelves/Chemical_Engineering", type: "Notes" },
      { label: "Clemson ASC", href: "https://www.clemson.edu/asc/", type: "Official" },
    ],
  },
  {
    id: "bioe-biomaterials",
    trackId: "bioengineering",
    year: "Year 3",
    term: "Fall",
    code: "BIOE 3700",
    title: "Biomaterials and biomechanics",
    level: "Major Core",
    features: ["videos", "notes", "official"],
    summary: "Material properties, biological interfaces, mechanical behavior, and medical-device design foundations.",
    resources: [
      { label: "MIT Biological Engineering", href: "https://ocw.mit.edu/search/?q=biological%20engineering", type: "Video" },
      { label: "Clemson Bioengineering", href: "https://www.clemson.edu/cecas/departments/bioengineering/", type: "Official" },
      { label: "Clemson Libraries", href: "https://libraries.clemson.edu/", type: "Official" },
    ],
  },
  {
    id: "cs-intro",
    trackId: "computer-science-bs",
    year: "Year 1",
    term: "Fall/Spring",
    code: "CPSC 1010 / 1020",
    title: "Programming foundations",
    level: "Foundation",
    features: ["videos", "practice", "notes"],
    summary: "Variables, control flow, functions, debugging, memory basics, and starter projects.",
    resources: [
      { label: "CS50 Weeks", href: "https://cs50.harvard.edu/x/weeks/", type: "Video" },
      { label: "freeCodeCamp Learn", href: "https://www.freecodecamp.org/learn", type: "Practice" },
      { label: "roadmap.sh", href: "https://roadmap.sh/", type: "Notes" },
    ],
  },
  {
    id: "cs-dsa",
    trackId: "computer-science-bs",
    year: "Year 2",
    term: "Fall",
    code: "CPSC 2120",
    title: "Data structures and algorithms",
    level: "Core",
    features: ["videos", "practice", "notes"],
    summary: "Lists, trees, graphs, hashing, sorting, runtime analysis, and coding interview foundations.",
    resources: [
      { label: "OpenDSA", href: "https://opendsa-server.cs.vt.edu/", type: "Practice" },
      { label: "MIT Algorithms", href: "https://ocw.mit.edu/search/?q=algorithms", type: "Video" },
      { label: "VisuAlgo", href: "https://visualgo.net/en", type: "Practice" },
    ],
  },
  {
    id: "bio-intro",
    trackId: "biology-bs",
    year: "Year 1",
    term: "Fall/Spring",
    code: "BIOL 1030 / 1040",
    title: "Biology core sequence",
    level: "Foundation",
    features: ["videos", "notes", "practice"],
    summary: "Cells, genetics, evolution, ecology, lab vocabulary, and diagrams that reward repetition.",
    resources: [
      { label: "OpenStax Biology 2e", href: "https://openstax.org/details/books/biology-2e", type: "Notes" },
      { label: "Khan Academy Biology", href: "https://www.khanacademy.org/science/biology", type: "Video" },
      { label: "Clemson Biology", href: "https://www.clemson.edu/science/academics/departments/biosci/", type: "Official" },
    ],
  },
  {
    id: "chem-organic",
    trackId: "chemistry-bs",
    year: "Year 2",
    term: "Fall/Spring",
    code: "CH 2230 / 2240",
    title: "Organic chemistry",
    level: "Core",
    features: ["videos", "practice", "notes"],
    summary: "Mechanisms, functional groups, synthesis, spectroscopy, and weekly practice habits.",
    resources: [
      { label: "Organic Chemistry Tutor", href: "https://www.youtube.com/@TheOrganicChemistryTutor", type: "Video" },
      { label: "LibreTexts Organic Chemistry", href: "https://chem.libretexts.org/Bookshelves/Organic_Chemistry", type: "Notes" },
      { label: "Clemson ASC", href: "https://www.clemson.edu/asc/", type: "Official" },
    ],
  },
  {
    id: "physics-em",
    trackId: "physics-bs",
    year: "Year 2",
    term: "Fall",
    code: "PHYS 2210",
    title: "Physics with Calculus II",
    level: "Core",
    features: ["videos", "practice", "notes"],
    summary: "Electric fields, circuits, magnetism, waves, and the second half of calculus-based physics.",
    resources: [
      { label: "MIT OCW E&M", href: "https://ocw.mit.edu/search/?q=electricity%20magnetism", type: "Video" },
      { label: "OpenStax University Physics 2", href: "https://openstax.org/details/books/university-physics-volume-2", type: "Notes" },
      { label: "Khan Academy E&M", href: "https://www.khanacademy.org/science/electrical-engineering", type: "Practice" },
    ],
  },
  {
    id: "math-linear",
    trackId: "math-bs",
    year: "Year 2",
    term: "Fall/Spring",
    code: "MATH 3110",
    title: "Linear algebra",
    level: "Core",
    features: ["videos", "practice", "notes"],
    summary: "Vectors, matrices, linear transformations, eigenvalues, and the math behind modeling and computation.",
    resources: [
      { label: "MIT Linear Algebra", href: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/", type: "Video" },
      { label: "Interactive Linear Algebra", href: "https://textbooks.math.gatech.edu/ila/", type: "Notes" },
      { label: "3Blue1Brown Essence", href: "https://www.3blue1brown.com/topics/linear-algebra", type: "Video" },
    ],
  },
];

const majorResources: MajorResource[] = [
  {
    id: "current-students",
    trackIds: ["all"],
    title: "Clemson Current Students",
    group: "Clemson",
    summary: "The official hub for Canvas, iROAR, Degree Works, Libraries, Registrar, billing, campus life, and support.",
    href: "https://www.clemson.edu/students/",
  },
  {
    id: "asc",
    trackIds: ["all"],
    title: "Academic Success Center",
    group: "Study",
    summary: "Tutoring, PAL sessions, coaching, workshops, and academic support for high-friction STEM courses.",
    href: "https://www.clemson.edu/asc/",
  },
  {
    id: "degree-works",
    trackIds: ["all"],
    title: "iROAR and Degree Works",
    group: "Planning",
    summary: "Registration, degree audits, official schedules, and academic planning checkpoints.",
    href: "https://iroar.clemson.edu/",
  },
  {
    id: "cecas",
    trackIds: ["mechanical-engineering", "electrical-engineering", "civil-engineering", "chemical-engineering", "bioengineering"],
    title: "College of Engineering, Computing and Applied Sciences",
    group: "Clemson",
    summary: "Department links, student services, engineering news, and CECAS-specific opportunities.",
    href: "https://www.clemson.edu/cecas/",
  },
  {
    id: "peer-wise",
    trackIds: ["mechanical-engineering", "electrical-engineering", "civil-engineering", "chemical-engineering", "bioengineering"],
    title: "PEER/WISE",
    group: "Study",
    summary: "Engineering mentoring, community, retention programs, and student support.",
    href: "https://www.clemson.edu/cecas/departments/peer-wise/",
  },
  {
    id: "career-center",
    trackIds: ["all"],
    title: "Career Center",
    group: "Career",
    summary: "Resume help, interviews, internships, co-op, UPIC, and employer events.",
    href: "https://career.clemson.edu/",
  },
  {
    id: "libraries",
    trackIds: ["all"],
    title: "Clemson Libraries",
    group: "Study",
    summary: "Research databases, citation help, study spaces, course reserves, and source-heavy project support.",
    href: "https://libraries.clemson.edu/",
  },
  {
    id: "ccit",
    trackIds: ["all"],
    title: "Canvas and CCIT",
    group: "Clemson",
    summary: "Canvas access, technology help, Clemson software, accounts, and campus IT support.",
    href: "https://www.clemson.edu/ccit/",
  },
];

const featureLabels: Record<FeatureId, string> = {
  videos: "Video lectures",
  notes: "Lecture notes",
  practice: "Practice problems",
  official: "Official Clemson links",
  advising: "Advising / planning",
};

const featurePhrases: Record<FeatureId, string> = {
  videos: "video lectures",
  notes: "lecture notes",
  practice: "practice problems",
  official: "official Clemson links",
  advising: "advising and planning",
};

const yearOrder = ["Year 1", "Year 2", "Year 3", "Year 4"] as const;

export function CoursesResourcesPage() {
  const [activeTopicId, setActiveTopicId] = useState<TopicId>("engineering");
  const [activeTrackId, setActiveTrackId] = useState("mechanical-engineering");
  const [activeSpecialty, setActiveSpecialty] = useState("All");
  const [activeFeatures, setActiveFeatures] = useState<FeatureId[]>([]);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"pathway" | "resources">("pathway");

  const visibleTracks = useMemo(
    () => tracks.filter((track) => track.topicId === activeTopicId),
    [activeTopicId],
  );

  const activeTrack = tracks.find((track) => track.id === activeTrackId) ?? visibleTracks[0] ?? tracks[0];
  const specialties = ["All", ...activeTrack.specialties];

  // Every filter except the course-feature checkboxes. Feature counts are taken from this set.
  const baseCourses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return courseItems
      .filter((course) => course.trackId === activeTrack.id)
      .filter((course) => {
        if (activeSpecialty === "All") return true;
        return [course.title, course.summary, course.code, ...course.resources.map((resource) => resource.label)]
          .join(" ")
          .toLowerCase()
          .includes(activeSpecialty.toLowerCase());
      })
      .filter((course) => {
        if (!normalizedQuery) return true;
        return [
          course.code,
          course.title,
          course.summary,
          course.year,
          course.term,
          course.level,
          ...course.resources.map((resource) => `${resource.label} ${resource.type}`),
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      });
  }, [activeSpecialty, activeTrack, query]);

  const visibleCourses = baseCourses
    .filter((course) => activeFeatures.every((feature) => course.features.includes(feature)))
    .sort((a, b) => {
      const yearDifference = yearOrder.indexOf(a.year) - yearOrder.indexOf(b.year);
      if (yearDifference !== 0) return yearDifference;
      return a.code.localeCompare(b.code);
    });

  const featureCounts = Object.fromEntries(
    (Object.keys(featureLabels) as FeatureId[]).map((feature) => [
      feature,
      baseCourses.filter(
        (course) =>
          course.features.includes(feature)
          && activeFeatures.filter((other) => other !== feature).every((other) => course.features.includes(other)),
      ).length,
    ]),
  ) as Record<FeatureId, number>;

  const groupedCourses = yearOrder
    .map((year) => ({
      year,
      courses: visibleCourses.filter((course) => course.year === year),
    }))
    .filter((group) => group.courses.length > 0);

  const visibleResources = majorResources.filter(
    (resource) => resource.trackIds.includes("all") || resource.trackIds.includes(activeTrack.id),
  );

  const selectTopic = (topicId: TopicId) => {
    const nextTrack = tracks.find((track) => track.topicId === topicId);
    setActiveTopicId(topicId);
    setActiveTrackId(nextTrack?.id ?? activeTrackId);
    setActiveSpecialty("All");
    setActiveFeatures([]);
    setQuery("");
  };

  const selectTrack = (trackId: string) => {
    setActiveTrackId(trackId);
    setActiveSpecialty("All");
    setActiveFeatures([]);
    setQuery("");
  };

  const toggleFeature = (feature: FeatureId) => {
    setActiveFeatures((current) =>
      current.includes(feature) ? current.filter((item) => item !== feature) : [...current, feature],
    );
  };

  const clearFilters = () => {
    setActiveSpecialty("All");
    setActiveFeatures([]);
    setQuery("");
  };

  const activeFilters = [
    ...(query.trim() ? [{ key: "query", label: `“${query.trim()}”`, remove: () => setQuery("") }] : []),
    ...(activeSpecialty !== "All" ? [{ key: "specialty", label: activeSpecialty, remove: () => setActiveSpecialty("All") }] : []),
    ...activeFeatures.map((feature) => ({ key: feature, label: featureLabels[feature], remove: () => toggleFeature(feature) })),
  ];

  const filters = (
    <FilterSidebar
      activeTopicId={activeTopicId}
      activeTrackId={activeTrack.id}
      visibleTracks={visibleTracks}
      activeFeatures={activeFeatures}
      featureCounts={featureCounts}
      showFeatures={mode === "pathway"}
      onSelectTopic={selectTopic}
      onSelectTrack={selectTrack}
      onToggleFeature={toggleFeature}
    />
  );

  return (
    <main className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader
        breadcrumbs={hierarchyForPath("/resources/classes")}
      />

      <section className="relative border-b-2 border-fos-ink/90 px-5 pb-0 pt-8 md:px-8 md:pt-10">
        <div className="pointer-events-none absolute inset-0 fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl">
          <h1 className="max-w-2xl text-[clamp(2.2rem,5vw,3.4rem)] font-extrabold leading-[0.95] tracking-tight">
            Class resources
          </h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-fos-ink/75">
            Choose a subject or major, then browse official and open learning resources for common Clemson
            courses.
          </p>
          <div className="mt-6 flex gap-6" role="group" aria-label="View">
            <ModeButton active={mode === "pathway"} label="Course pathway" onClick={() => setMode("pathway")} />
            <ModeButton active={mode === "resources"} label="Major resources" onClick={() => setMode("resources")} />
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 md:px-8 md:py-10">
        <div className="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-12">
          <details className="group border-y-2 border-fos-ink lg:hidden">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-heading text-base font-bold marker:content-none">
              Subject, major and filters
              <span className="text-sm font-normal text-fos-ink/70" aria-hidden="true">
                {activeTrack.label} <span className="inline-block transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
              </span>
            </summary>
            <div className="pb-4 pt-2">{filters}</div>
          </details>
          <div className="hidden lg:block">{filters}</div>

          <section aria-labelledby="class-results-heading" className="min-w-0">
            <h2 id="class-results-heading" className="text-3xl font-extrabold leading-tight">{activeTrack.label}</h2>
            <p className="mt-1 max-w-2xl text-base leading-7 text-fos-ink/70">{activeTrack.description}</p>

            {mode === "pathway" ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
                <label className="block">
                  <span className="block font-heading text-sm font-bold">Search classes</span>
                  <span className="relative mt-2 block">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fos-ink/70" aria-hidden="true" />
                    <input
                      type="search"
                      value={query}
                      name="course-resource-search"
                      autoComplete="off"
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Class, topic or resource"
                      className="h-12 w-full rounded-lg border-2 border-fos-ink/25 bg-white pl-11 pr-4 text-base outline-none transition focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/25"
                    />
                  </span>
                </label>
                <label className="block">
                  <span className="block font-heading text-sm font-bold">Focus</span>
                  <select
                    name="specialty"
                    value={activeSpecialty}
                    onChange={(event) => setActiveSpecialty(event.target.value)}
                    className="mt-2 h-12 w-full rounded-lg border-2 border-fos-ink/25 bg-white px-3 text-base outline-none focus-visible:border-fos-primary focus-visible:ring-2 focus-visible:ring-fos-primary/25"
                  >
                    {specialties.map((specialty) => (
                      <option key={specialty} value={specialty}>{specialty === "All" ? "All topics" : specialty}</option>
                    ))}
                  </select>
                </label>
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-b-2 border-fos-ink pb-3">
              <p className="m-0 font-heading text-base font-bold" aria-live="polite">
                {mode === "pathway"
                  ? `${visibleCourses.length} ${visibleCourses.length === 1 ? "class" : "classes"}`
                  : `${visibleResources.length} ${visibleResources.length === 1 ? "resource" : "resources"}`}
              </p>
              {mode === "pathway" && activeFilters.length ? (
                <>
                  <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Active filters">
                    {activeFilters.map((filter) => (
                      <li key={filter.key}>
                        <button
                          type="button"
                          onClick={filter.remove}
                          aria-label={`Remove filter: ${filter.label}`}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-fos-ink/30 bg-white px-2.5 text-sm font-semibold hover:border-fos-ink"
                        >
                          {filter.label}
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={clearFilters} className="min-h-9 text-sm font-semibold text-fos-primary underline underline-offset-4 hover:text-fos-ink">
                    Clear all
                  </button>
                </>
              ) : null}
            </div>

            {mode === "pathway" ? (
              <PathwayResults groupedCourses={groupedCourses} onClear={clearFilters} />
            ) : (
              <ResourceResults resources={visibleResources} />
            )}
          </section>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}

function FilterSidebar({
  activeTopicId,
  activeTrackId,
  visibleTracks,
  activeFeatures,
  featureCounts,
  showFeatures,
  onSelectTopic,
  onSelectTrack,
  onToggleFeature,
}: {
  activeTopicId: TopicId;
  activeTrackId: string;
  visibleTracks: Track[];
  activeFeatures: FeatureId[];
  featureCounts: Record<FeatureId, number>;
  showFeatures: boolean;
  onSelectTopic: (topicId: TopicId) => void;
  onSelectTrack: (trackId: string) => void;
  onToggleFeature: (feature: FeatureId) => void;
}) {
  return (
    <aside className="grid gap-8">
      <FilterGroup title="Subject">
        {topics.map((topic) => {
          const majors = tracks.filter((track) => track.topicId === topic.id).length;
          return (
            <OptionButton key={topic.id} active={activeTopicId === topic.id} onClick={() => onSelectTopic(topic.id)} label={topic.label} count={`${majors} ${majors === 1 ? "major" : "majors"}`} />
          );
        })}
      </FilterGroup>

      <FilterGroup title="Major">
        {visibleTracks.map((track) => {
          const classes = courseItems.filter((course) => course.trackId === track.id).length;
          return (
            <OptionButton key={track.id} active={activeTrackId === track.id} onClick={() => onSelectTrack(track.id)} label={track.label} count={`${classes}`} />
          );
        })}
      </FilterGroup>

      {showFeatures ? (
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="font-heading text-sm font-bold">Includes</legend>
          <div className="mt-2 grid border-t border-fos-ink/20">
            {(Object.keys(featureLabels) as FeatureId[]).map((feature) => (
              <label key={feature} className="flex min-h-11 cursor-pointer items-center gap-2.5 border-b border-fos-ink/10 text-sm">
                <input
                  type="checkbox"
                  checked={activeFeatures.includes(feature)}
                  onChange={() => onToggleFeature(feature)}
                  className="h-4 w-4 accent-[#006b63]"
                />
                <span className="flex-1">{featureLabels[feature]}</span>
                <span className="text-fos-ink/70">{featureCounts[feature]}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
    </aside>
  );
}

function FilterGroup({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <section>
      <h2 className="font-heading text-sm font-bold">{title}</h2>
      <ul className="m-0 mt-2 list-none border-t border-fos-ink/20 p-0">{children}</ul>
    </section>
  );
}

function OptionButton({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: string }) {
  return (
    <li className="border-b border-fos-ink/10">
      <button
        type="button"
        aria-pressed={active}
        onClick={onClick}
        className={cn(
          "flex min-h-11 w-full items-center justify-between gap-3 py-2 text-left text-sm transition-colors hover:text-fos-primary",
          active ? "font-bold text-fos-primary" : "text-fos-ink/80",
        )}
      >
        <span className="flex items-center gap-2">
          {active ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : <span className="h-4 w-4 shrink-0" aria-hidden="true" />}
          {label}
        </span>
        <span className="shrink-0 font-normal text-fos-ink/70">{count}</span>
      </button>
    </li>
  );
}

function PathwayResults({
  groupedCourses,
  onClear,
}: {
  groupedCourses: {
    year: CourseItem["year"];
    courses: CourseItem[];
  }[];
  onClear: () => void;
}) {
  if (groupedCourses.length === 0) {
    return <EmptyState onClear={onClear} />;
  }

  return (
    <div className="mt-2">
      {groupedCourses.map((group) => (
        <section key={group.year} aria-labelledby={`year-${group.year.replace(" ", "-")}`} className="mt-8 first:mt-6">
          <div className="flex items-baseline justify-between gap-4">
            <h3 id={`year-${group.year.replace(" ", "-")}`} className="text-xl font-extrabold">{group.year}</h3>
            <p className="m-0 text-sm text-fos-ink/65">{group.courses.length} {group.courses.length === 1 ? "class" : "classes"}</p>
          </div>
          <ul className="m-0 mt-2 list-none border-t border-fos-ink/25 p-0">
            {group.courses.map((course) => (
              <CourseResult key={course.id} course={course} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function CourseResult({ course }: { course: CourseItem }) {
  return (
    <li className="grid gap-2 border-b border-fos-ink/15 py-5 md:grid-cols-[130px_minmax(0,1fr)] md:gap-8">
      <div>
        <p className="m-0 font-mono text-sm font-bold text-fos-primary">{course.code}</p>
        <p className="m-0 mt-1 text-sm text-fos-ink/65">{course.term}, {course.level.toLowerCase()}</p>
      </div>

      <div className="min-w-0">
        <h4 className="text-xl font-extrabold leading-tight">{course.title}</h4>
        <p className="mt-1.5 max-w-2xl text-base leading-7 text-fos-ink/75">{course.summary}</p>
        <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
          {course.resources.map((resource) => (
            <li key={resource.href}>
              <a
                href={resource.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-8 items-center gap-1.5 text-sm font-semibold text-fos-primary underline decoration-fos-primary/35 underline-offset-4 hover:text-fos-ink hover:decoration-current"
              >
                {resource.label}
                <span className="font-normal text-fos-ink/70 no-underline">({resource.type.toLowerCase()})</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="m-0 mt-2 text-sm text-fos-ink/70">Includes {listInWords(course.features.map((feature) => featurePhrases[feature]))}.</p>
      </div>
    </li>
  );
}

function ResourceResults({ resources }: { resources: MajorResource[] }) {
  return (
    <ul className="m-0 mt-2 list-none p-0">
      {resources.map((resource) => (
        <li key={resource.id} className="border-b border-fos-ink/15 py-5">
          <p className="m-0 text-sm font-semibold text-fos-ink/65">{resource.group}</p>
          <a
            href={resource.href}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-2 text-xl font-extrabold leading-tight text-fos-ink underline decoration-fos-ink/20 underline-offset-4 hover:text-fos-primary hover:decoration-current"
          >
            {resource.title}
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <p className="mt-1.5 max-w-2xl text-base leading-7 text-fos-ink/75">{resource.summary}</p>
        </li>
      ))}
    </ul>
  );
}

function ModeButton({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "-mb-[2px] min-h-12 border-b-4 px-0.5 font-heading text-base font-bold transition-colors",
        active ? "border-fos-primary text-fos-ink" : "border-transparent text-fos-ink/65 hover:text-fos-ink",
      )}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="mt-6 max-w-xl">
      <p className="m-0 font-heading text-xl font-bold">No classes match these filters.</p>
      <p className="mt-2 text-base leading-7 text-fos-ink/75">
        Try removing a filter or searching a broader topic like calculus, circuits, design, Canvas or advising.
      </p>
      <button type="button" onClick={onClear} className="mt-3 min-h-11 font-semibold text-fos-primary underline underline-offset-4 hover:text-fos-ink">
        Clear all filters
      </button>
    </div>
  );
}

function listInWords(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}
