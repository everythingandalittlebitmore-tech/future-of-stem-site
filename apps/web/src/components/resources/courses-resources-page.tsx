"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  BriefcaseBusiness,
  Check,
  ExternalLink,
  FileText,
  GraduationCap,
  Library,
  Search,
  X,
} from "lucide-react";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { Button } from "@/components/ui/button";
import { hierarchyForPath } from "@/lib/site-hierarchy";
import { Input } from "@/components/ui/input";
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

  const activeTopic = topics.find((topic) => topic.id === activeTopicId) ?? topics[0];
  const activeTrack = tracks.find((track) => track.id === activeTrackId) ?? visibleTracks[0] ?? tracks[0];
  const specialties = ["All", ...activeTrack.specialties];

  const visibleCourses = useMemo(() => {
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
      .filter((course) => activeFeatures.every((feature) => course.features.includes(feature)))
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
      })
      .sort((a, b) => {
        const yearDifference = yearOrder.indexOf(a.year) - yearOrder.indexOf(b.year);
        if (yearDifference !== 0) return yearDifference;
        return a.code.localeCompare(b.code);
      });
  }, [activeFeatures, activeSpecialty, activeTrack, query]);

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

  return (
    <main className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader
        breadcrumbs={hierarchyForPath("/resources/classes")}
        cta={{ label: "Ask Future of STEM", href: "/ask" }}
      />

      <section className="relative border-b-2 border-fos-ink/90 px-5 py-8 md:px-8 md:py-10">
        <div className="pointer-events-none absolute inset-0 fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="fos-eyebrow text-fos-primary">Clemson class finder</p>
              <h1 className="mt-3 max-w-2xl text-[clamp(2.2rem,5vw,3.4rem)] font-extrabold leading-[0.95] tracking-tight">
                Class resources
              </h1>
              <p className="mt-3 max-w-xl text-[0.95rem] leading-7 text-fos-ink/70">
                Choose a subject or major, then browse official and open learning resources for common Clemson
                courses.
              </p>
            </div>
            <div className="flex gap-2">
              <ModeButton active={mode === "pathway"} label="Course pathway" onClick={() => setMode("pathway")} />
              <ModeButton active={mode === "resources"} label="Major resources" onClick={() => setMode("resources")} />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 md:px-8">
        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)_260px]">
          <details className="group border-2 border-fos-ink bg-white lg:hidden">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 font-mono text-xs font-bold uppercase tracking-[0.08em] marker:content-none">
              Filters and course path
              <span aria-hidden="true">{activeFeatures.length + (activeSpecialty === "All" ? 0 : 1)} active <span className="inline-block transition-transform group-open:rotate-45">+</span></span>
            </summary>
            <div className="grid gap-5 border-t-2 border-fos-ink/15 p-3">
              <SelectorPanel
                activeTopicId={activeTopicId}
                activeTrackId={activeTrack.id}
                visibleTracks={visibleTracks}
                onSelectTopic={selectTopic}
                onSelectTrack={selectTrack}
              />
              <FeaturePanel
                activeFeatures={activeFeatures}
                onToggleFeature={toggleFeature}
                onClear={clearFilters}
                activeTrack={activeTrack}
                activeTopic={activeTopic}
              />
            </div>
          </details>
          <div className="hidden lg:block">
          <SelectorPanel
            activeTopicId={activeTopicId}
            activeTrackId={activeTrack.id}
            visibleTracks={visibleTracks}
            onSelectTopic={selectTopic}
            onSelectTrack={selectTrack}
          />
          </div>

          <section aria-label="Course resource results" className="min-w-0">
            <div className="border-2 border-fos-ink bg-white fos-shadow-ink">
              <label className="relative flex items-center border-b-2 border-fos-ink/15">
                <span className="sr-only">Search course resources</span>
                <Search className="pointer-events-none absolute left-4 h-4 w-4 text-fos-ink/70" aria-hidden="true" />
                <Input
                  value={query}
                  name="course-resource-search"
                  autoComplete="off"
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by class, topic, resource, or tool"
                  className="h-12 rounded-none border-0 bg-transparent pl-11 text-base shadow-none focus-visible:ring-0"
                />
              </label>

              <div className="flex gap-2 overflow-x-auto p-3 sm:flex-wrap">
                {specialties.map((specialty) => (
                  <button
                    key={specialty}
                    type="button"
                    className={cn(
                      "min-h-11 shrink-0 rounded-full border-2 border-fos-ink/15 px-4 text-[0.78rem] font-bold uppercase tracking-[0.02em] transition-[color,background-color,border-color]",
                      activeSpecialty === specialty
                        ? "border-fos-ink bg-fos-primary text-fos-primary-foreground"
                        : "bg-white text-fos-ink/70 hover:border-fos-ink/40 hover:bg-fos-mint/40",
                    )}
                    onClick={() => setActiveSpecialty(specialty)}
                  >
                    {specialty}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-b border-fos-ink/10 pb-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="fos-eyebrow text-fos-primary">{activeTopic.label}</p>
                <h2 className="mt-1 text-2xl font-extrabold leading-tight">{activeTrack.label}</h2>
                <p className="mt-1 max-w-lg text-sm leading-6 text-fos-ink/65">{activeTrack.description}</p>
              </div>
              <div className="fos-sticker shrink-0 gap-1.5 self-start bg-fos-gold/20 text-fos-ink md:self-auto">
                <span className="text-fos-ink/70">
                  {mode === "pathway" ? "Courses shown" : "Resources shown"}
                </span>
                <span className="text-fos-red">
                  {mode === "pathway" ? visibleCourses.length : visibleResources.length}
                </span>
              </div>
            </div>

            {mode === "pathway" ? (
              <PathwayResults groupedCourses={groupedCourses} />
            ) : (
              <ResourceResults resources={visibleResources} />
            )}
          </section>

          <div className="hidden lg:block">
          <FeaturePanel
            activeFeatures={activeFeatures}
            onToggleFeature={toggleFeature}
            onClear={clearFilters}
            activeTrack={activeTrack}
            activeTopic={activeTopic}
          />
          </div>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}

function SelectorPanel({
  activeTopicId,
  activeTrackId,
  visibleTracks,
  onSelectTopic,
  onSelectTrack,
}: {
  activeTopicId: TopicId;
  activeTrackId: string;
  visibleTracks: Track[];
  onSelectTopic: (topicId: TopicId) => void;
  onSelectTrack: (trackId: string) => void;
}) {
  return (
    <aside className="grid gap-4 lg:block">
      <FinderList title="Topic">
        {topics.map((topic) => (
          <button
            key={topic.id}
            type="button"
            className={cn(
              "flex min-h-11 w-full items-center justify-between border-b border-fos-ink/10 px-3 py-2 text-left text-sm font-semibold transition-all last:border-b-0",
              activeTopicId === topic.id
                ? "bg-fos-primary text-fos-primary-foreground"
                : "bg-white text-fos-ink/75 hover:bg-fos-mint/40",
            )}
            onClick={() => onSelectTopic(topic.id)}
          >
            <span>{topic.label}</span>
            {activeTopicId === topic.id ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
          </button>
        ))}
      </FinderList>

      <FinderList title={activeTopicId === "engineering" ? "Engineering major" : "Major"}>
        {visibleTracks.map((track) => (
          <button
            key={track.id}
            type="button"
            className={cn(
              "flex min-h-11 w-full items-center justify-between border-b border-fos-ink/10 px-3 py-2 text-left text-sm font-semibold transition-all last:border-b-0",
              activeTrackId === track.id
                ? "bg-fos-primary text-fos-primary-foreground"
                : "bg-white text-fos-ink/75 hover:bg-fos-mint/40",
            )}
            onClick={() => onSelectTrack(track.id)}
          >
            <span>{track.label}</span>
            {activeTrackId === track.id ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
          </button>
        ))}
      </FinderList>
    </aside>
  );
}

function FinderList({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <section className="mb-4 border-2 border-fos-ink/15 bg-white lg:mb-4">
      <h2 className="fos-eyebrow border-b-2 border-fos-ink/15 bg-fos-mint/30 px-3 py-2 text-fos-ink/70">{title}</h2>
      <div className="max-h-[280px] overflow-y-auto">{children}</div>
    </section>
  );
}

function FeaturePanel({
  activeFeatures,
  activeTopic,
  activeTrack,
  onClear,
  onToggleFeature,
}: {
  activeFeatures: FeatureId[];
  activeTopic: Topic;
  activeTrack: Track;
  onClear: () => void;
  onToggleFeature: (feature: FeatureId) => void;
}) {
  return (
    <aside className="space-y-4">
      <section className="border-2 border-fos-ink/15 bg-white">
        <h2 className="fos-eyebrow border-b-2 border-fos-ink/15 bg-fos-mint/30 px-3 py-2 text-fos-ink/70">
          Filter by course feature
        </h2>
        <div className="grid gap-1 p-3">
          {(Object.keys(featureLabels) as FeatureId[]).map((feature) => {
            const active = activeFeatures.includes(feature);
            return (
              <button
                key={feature}
                type="button"
                className="flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-left text-sm font-medium transition-colors hover:bg-fos-mint/30"
                onClick={() => onToggleFeature(feature)}
                aria-pressed={active}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 border-fos-ink/30 bg-white transition-colors",
                    active && "border-fos-primary bg-fos-primary text-fos-primary-foreground",
                  )}
                >
                  {active ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                </span>
                <span>{featureLabels[feature]}</span>
              </button>
            );
          })}
        </div>
        <div className="border-t-2 border-fos-ink/15 p-3">
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full gap-2 rounded-lg border-fos-ink/25 bg-white text-xs font-bold uppercase tracking-[0.04em] hover:bg-fos-mint/30"
            onClick={onClear}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear search filters
          </Button>
        </div>
      </section>

      <section className="border-2 border-fos-ink bg-white p-4 fos-shadow-gold">
        <p className="fos-eyebrow text-fos-red">Current path</p>
        <h2 className="mt-1.5 text-lg font-extrabold leading-tight">{activeTrack.label}</h2>
        <p className="mt-2 text-sm leading-6 text-fos-ink/65">{activeTopic.description}</p>
      </section>
    </aside>
  );
}

function PathwayResults({
  groupedCourses,
}: {
  groupedCourses: {
    year: CourseItem["year"];
    courses: CourseItem[];
  }[];
}) {
  if (groupedCourses.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="mt-5 space-y-6">
      {groupedCourses.map((group) => (
        <section key={group.year}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="fos-eyebrow text-fos-ink">{group.year}</h3>
            <p className="fos-eyebrow text-fos-ink/70">{group.courses.length} classes</p>
          </div>
          <div className="grid gap-3">
            {group.courses.map((course) => (
              <CourseResult key={course.id} course={course} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function CourseResult({ course }: { course: CourseItem }) {
  return (
    <article className="grid gap-4 border-2 border-fos-ink/12 bg-white p-4 transition-shadow hover:border-fos-ink/30 hover:fos-shadow-teal sm:p-5 md:grid-cols-[128px_minmax(0,1fr)]">
      <div className="flex flex-row items-start gap-2 md:flex-col md:gap-2">
        <div>
          <p className="font-mono text-[0.8rem] font-bold text-fos-primary">{course.code}</p>
          <p className="fos-eyebrow mt-1 text-fos-ink/70">{course.term}</p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full border-2 border-fos-ink/15 bg-fos-mint/30 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.04em] text-fos-ink/75">
          {course.level}
        </span>
      </div>

      <div className="min-w-0">
        <h4 className="text-xl font-extrabold leading-tight">{course.title}</h4>
        <p className="mt-2 text-sm leading-6 text-fos-ink/65">{course.summary}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {course.features.map((feature) => (
            <span
              key={feature}
              className="rounded-full border border-fos-ink/15 bg-fos-paper px-2.5 py-1 text-[0.7rem] font-semibold text-fos-ink/65"
            >
              {featureLabels[feature]}
            </span>
          ))}
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
          {course.resources.map((resource) => (
            <a
              key={resource.href}
              href={resource.href}
              target="_blank"
              rel="noreferrer"
              className="group flex min-h-11 items-center justify-between gap-3 rounded-lg border-2 border-fos-ink/15 bg-white px-3 py-2 text-sm font-semibold text-fos-ink no-underline transition-all hover:-translate-y-0.5 hover:border-fos-primary hover:text-fos-primary hover:fos-shadow-teal"
            >
              <span className="min-w-0">
                <span className="fos-eyebrow block text-fos-ink/70 group-hover:text-fos-primary/70">
                  {resource.type}
                </span>
                <span className="block truncate">{resource.label}</span>
              </span>
              <ExternalLink
                className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}

function ResourceResults({ resources }: { resources: MajorResource[] }) {
  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-2">
      {resources.map((resource) => (
        <a
          key={resource.id}
          href={resource.href}
          target="_blank"
          rel="noreferrer"
          className="group flex min-h-[190px] flex-col border-2 border-fos-ink/15 bg-white p-4 text-fos-ink no-underline transition-all hover:-translate-y-0.5 hover:border-fos-ink hover:fos-shadow-ink sm:p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="fos-eyebrow text-fos-red">{resource.group}</p>
              <h3 className="mt-1.5 text-xl font-extrabold leading-tight">{resource.title}</h3>
            </div>
            <ResourceIcon group={resource.group} />
          </div>
          <p className="mt-3 text-sm leading-6 text-fos-ink/65">{resource.summary}</p>
          <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-bold text-fos-primary">
            Open resource
            <ExternalLink
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </a>
      ))}
    </div>
  );
}

function ResourceIcon({ group }: { group: MajorResource["group"] }) {
  const className = "h-5 w-5";

  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-fos-ink bg-fos-gold/25 text-fos-ink">
      {group === "Career" ? <BriefcaseBusiness className={className} aria-hidden="true" /> : null}
      {group === "Study" ? <Library className={className} aria-hidden="true" /> : null}
      {group === "Planning" ? <FileText className={className} aria-hidden="true" /> : null}
      {group === "Clemson" ? <GraduationCap className={className} aria-hidden="true" /> : null}
    </span>
  );
}

function ModeButton({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className={cn(
        "min-h-11 rounded-lg border-2 px-4 text-[0.78rem] font-bold uppercase tracking-[0.03em] transition-all",
        active
          ? "border-fos-ink bg-fos-ink text-fos-cream"
          : "border-fos-ink/20 bg-white text-fos-ink/70 hover:border-fos-ink/50 hover:bg-fos-mint/30",
      )}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function EmptyState() {
  return (
    <div className="mt-5 border-2 border-dashed border-fos-ink/20 bg-white px-6 py-14 text-center">
      <BookOpen className="mx-auto h-10 w-10 text-fos-primary" aria-hidden="true" />
      <p className="mt-4 text-lg font-extrabold uppercase tracking-[0.02em]">No matching resources</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-fos-ink/65">
        Try clearing a feature checkbox, changing the specialty, or searching a broader topic like calculus, circuits,
        design, Canvas, or advising.
      </p>
    </div>
  );
}
