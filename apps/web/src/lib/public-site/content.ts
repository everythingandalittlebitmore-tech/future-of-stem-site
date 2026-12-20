import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  Compass,
  FileQuestion,
  GraduationCap,
  MapPinned,
  MessageSquareText,
  Sparkles,
  Upload,
  Users,
  type LucideIcon,
} from "lucide-react";

export const references = [
  {
    name: "Stellic",
    url: "https://www.stellic.com/",
    pattern: "calm academic hero, one primary action, and tool clarity",
  },
  {
    name: "Girls Who Code Clubs",
    url: "https://girlswhocode.com/programs/clubs-program",
    pattern: "club-photo credibility, mission-first copy, and start/join chapter framing",
  },
  {
    name: "Hack Club Team",
    url: "https://hackclub.com/team/",
    pattern: "simple student leader cards, faces, roles, and human bios",
  },
  {
    name: "Common App Explore",
    url: "https://www.commonapp.org/explore/",
    pattern: "searchable school cards with clear entry points",
  },
  {
    name: "FIRST Local Support",
    url: "https://www.firstinspires.org/find-local-support",
    pattern: "local-support routing without exposing private volunteer details",
  },
  {
    name: "Stack Overflow",
    url: "https://stackoverflow.com/help/how-to-ask",
    pattern: "guided question quality: context, attempt, need, and route",
  },
] as const;

export const schools = [
  {
    id: "clemson",
    availability: "public",
    name: "Clemson University",
    shortName: "Clemson",
    href: "/schools/clemson",
    status: "Available",
    location: "Clemson, SC",
    description: "Question form, student tools, and Clemson resources.",
  },
  {
    id: "penn-state",
    availability: "hidden",
    name: "Penn State University",
    shortName: "Penn State",
    href: "/schools/penn-state",
    status: "Local team growing",
    location: "State College, PA",
    description: "Student tools and questions reviewed by the founding team while a local team grows.",
  },
  {
    id: "umass-lowell",
    availability: "hidden",
    name: "UMass Lowell",
    shortName: "UMass Lowell",
    href: "/schools/umass-lowell",
    status: "Local team needed",
    location: "Lowell, MA",
    description: "Student tools and questions reviewed by the founding team while a local team is formed.",
  },
  {
    id: "request",
    availability: "public",
    name: "Build Your Own Chapter",
    shortName: "Your School",
    href: "/chapters/new",
    status: "New chapter",
    location: "Any campus",
    description: "Start a Future of STEM chapter at your campus.",
  },
] as const;

export const publicSchools = schools.filter((school) => school.availability === "public");

export const homeBenefits = [
  {
    title: "Start with the right campus",
    description: "Students pick Clemson or another school first, then see the advice desk, tools, and resources that fit.",
    icon: Compass,
  },
  {
    title: "Ask a better question",
    description: "The advice form turns a messy problem into a clear email request with course, deadline, and context.",
    icon: MessageSquareText,
  },
  {
    title: "Use the tools when class gets messy",
    description: "Syllabi, screenshots, course calendars, and exports live in one Semester Command Center instead of scattered pages.",
    icon: Upload,
  },
] as const;

export const clemsonTools = [
  {
    title: "Semester Command Center",
    description: "Drag in syllabi, screenshots, PDFs, DOCX, CSV, and calendar files. Review dates before export.",
    href: "/tools/semester-command-center",
    action: "Open toolkit",
    icon: Sparkles,
  },
  {
    title: "Calendar Export Pack",
    description: "Generate ICS and Google Calendar CSV from reviewed rows, plus checklist, summary, JSON, DOCX, and PDF.",
    href: "/tools/semester-command-center",
    action: "Prepare exports",
    icon: CalendarDays,
  },
  {
    title: "Ask Future of STEM",
    description: "Create a clear question from your course, issue, and deadline, then send it to the Future of STEM team.",
    href: "/ask?school=clemson",
    action: "Write request",
    icon: MessageSquareText,
  },
] as const;

export type SchoolHubCard = {
  title: string;
  line: string;
  href: string;
  mark: string;
  eyebrow: string;
  icon: LucideIcon;
  imageClass: string;
  markClass: string;
};

export type SchoolHubLink = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

export type SchoolHubContent = {
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  yearLabel: string;
  sectionTitle: string;
  navLabel: string;
  fieldNote: string;
  cards: readonly SchoolHubCard[];
};

export const schoolHubs = {
  clemson: {
    slug: "clemson",
    title: "Clemson University",
    shortTitle: "Clemson",
    subtitle:
      "Clemson is where Future of STEM started. Use the question form, semester tools, and official links below.",
    yearLabel: "2026",
    sectionTitle: "Clemson Home",
    navLabel: "Clemson home navigation",
    fieldNote: "Chapter no. 01 · Available · Founded by Clemson students",
    cards: [
      {
        title: "Ask a question",
        line: "Send a STEM question with the class, subject, and deadline.",
        href: "/ask?school=clemson",
        mark: "ASK",
        eyebrow: "Advice desk",
        icon: MessageSquareText,
        imageClass:
          "bg-[linear-gradient(135deg,rgba(0,107,99,0.96),rgba(0,132,150,0.82)),linear-gradient(90deg,#006b63,#83d7cf)]",
        markClass: "bg-[#006b63] text-white",
      },
      {
        title: "Major Discovery",
        line: "Compare STEM majors, class links, careers, resources, and fit.",
        href: "/stem-majors?school=clemson",
        mark: "MAJ",
        eyebrow: "STEM paths",
        icon: Compass,
        imageClass:
          "bg-[linear-gradient(135deg,rgba(82,45,128,0.94),rgba(0,107,99,0.82)),linear-gradient(90deg,#522d80,#006b63)]",
        markClass: "bg-[#522d80] text-white",
      },
      {
        title: "Student tools",
        line: "Choose a tool for schedules, grades, or registration.",
        href: "/tools?school=clemson",
        mark: "FOS",
        eyebrow: "Student tools",
        icon: Sparkles,
        imageClass:
          "bg-[linear-gradient(135deg,rgba(245,102,0,0.96),rgba(217,0,27,0.72)),linear-gradient(90deg,#f56600,#d9001b)]",
        markClass: "bg-[#f56600] text-white",
      },
    ],
  },
  "umass-lowell": {
    slug: "umass-lowell",
    title: "UMass Lowell",
    shortTitle: "UMass Lowell",
    subtitle:
      "Future of STEM tools are available for UMass Lowell students. The founding team reviews questions while a local student team is formed.",
    yearLabel: "2026",
    sectionTitle: "UMass Lowell Home",
    navLabel: "UMass Lowell home navigation",
    fieldNote: "Chapter no. 03 · Local team needed · Questions are reviewed by the Future of STEM team",
    cards: [
      {
        title: "Ask a question",
        line: "Send a STEM question with the class, subject, and deadline.",
        href: "/ask?school=umass-lowell",
        mark: "ASK",
        eyebrow: "Advice desk",
        icon: MessageSquareText,
        imageClass:
          "bg-[linear-gradient(135deg,rgba(0,92,168,0.96),rgba(0,107,99,0.82)),linear-gradient(90deg,#005ca8,#006b63)]",
        markClass: "bg-[#005ca8] text-white",
      },
      {
        title: "Major Discovery",
        line: "Compare STEM paths, class links, resources, and fit before asking for chapter-specific help.",
        href: "/stem-majors?school=umass-lowell",
        mark: "MAJ",
        eyebrow: "STEM paths",
        icon: Compass,
        imageClass:
          "bg-[linear-gradient(135deg,rgba(200,16,46,0.94),rgba(0,92,168,0.84)),linear-gradient(90deg,#c8102e,#005ca8)]",
        markClass: "bg-[#c8102e] text-white",
      },
      {
        title: "Student tools",
        line: "Choose a tool for schedules, grades, or registration.",
        href: "/tools?school=umass-lowell",
        mark: "FOS",
        eyebrow: "Student tools",
        icon: Sparkles,
        imageClass:
          "bg-[linear-gradient(135deg,rgba(0,58,112,0.96),rgba(215,162,58,0.74)),linear-gradient(90deg,#003a70,#d7a23a)]",
        markClass: "bg-[#003a70] text-white",
      },
    ],
  },
  "penn-state": {
    slug: "penn-state",
    title: "Penn State University",
    shortTitle: "Penn State",
    subtitle:
      "Future of STEM tools are available for Penn State students. The founding team reviews questions while verified local responders are recruited.",
    yearLabel: "2026",
    sectionTitle: "Penn State Home",
    navLabel: "Penn State home navigation",
    fieldNote: "Chapter no. 02 · Local team growing · Questions are reviewed by the Future of STEM team",
    cards: [
      {
        title: "Ask a question",
        line: "Send a STEM question with the class, subject, and deadline.",
        href: "/ask?school=penn-state",
        mark: "ASK",
        eyebrow: "Advice desk",
        icon: MessageSquareText,
        imageClass:
          "bg-[linear-gradient(135deg,rgba(0,107,99,0.96),rgba(0,132,150,0.82)),linear-gradient(90deg,#006b63,#83d7cf)]",
        markClass: "bg-[#006b63] text-white",
      },
      {
        title: "Major Discovery",
        line: "Compare STEM paths, class links, resources, and fit before asking for chapter-specific help.",
        href: "/stem-majors?school=penn-state",
        mark: "MAJ",
        eyebrow: "STEM paths",
        icon: Compass,
        imageClass:
          "bg-[linear-gradient(135deg,rgba(82,45,128,0.94),rgba(0,107,99,0.82)),linear-gradient(90deg,#522d80,#006b63)]",
        markClass: "bg-[#522d80] text-white",
      },
      {
        title: "Student tools",
        line: "Choose a tool for schedules, grades, or registration.",
        href: "/tools?school=penn-state",
        mark: "FOS",
        eyebrow: "Student tools",
        icon: Sparkles,
        imageClass:
          "bg-[linear-gradient(135deg,rgba(245,102,0,0.96),rgba(217,0,27,0.72)),linear-gradient(90deg,#f56600,#d9001b)]",
        markClass: "bg-[#f56600] text-white",
      },
    ],
  },
} as const satisfies Record<string, SchoolHubContent>;

export const clemsonResources = [
  {
    title: "Academic Calendar",
    description: "Check add/drop, holiday, withdrawal, and exam-window dates before finalizing exports.",
    href: "https://www.clemson.edu/registrar/academic-calendars/",
    icon: CalendarDays,
  },
  {
    title: "Registrar",
    description: "Use for registration policies, official records, course information, and calendar confirmation.",
    href: "https://www.clemson.edu/registrar/",
    icon: ClipboardList,
  },
  {
    title: "Canvas",
    description: "Copy syllabus text, due dates, module details, and course calendars into the toolkit.",
    href: "https://clemson.instructure.com/",
    icon: BookOpen,
  },
  {
    title: "CU Navigate",
    description: "Use list-view screenshots when possible. The toolkit handles the list view more reliably than grid-only screenshots.",
    href: "https://clemson.navigate.eab.com/",
    icon: MapPinned,
  },
  {
    title: "Academic Success Center",
    description: "Find tutoring, coaching, workshops, and study support when the plan shows a risky week.",
    href: "https://www.clemson.edu/asc/",
    icon: GraduationCap,
  },
  {
    title: "Future Chapter Kit",
    description: "Adapt the Clemson structure for another school: tools, resources, an advice workflow, and local leaders.",
    href: "/chapters/new",
    icon: Users,
  },
] as const;

export const pennStateResources = [
  {
    title: "Academic Calendar",
    description: "Check official semester dates, deadlines, holidays, and exam windows before finalizing exports.",
    href: "https://www.registrar.psu.edu/academic-calendars/",
    icon: CalendarDays,
  },
  {
    title: "Canvas",
    description: "Copy syllabus text, due dates, modules, and course-calendar details into the toolkit.",
    href: "https://canvas.psu.edu/",
    icon: BookOpen,
  },
  {
    title: "Academic Advising",
    description: "Use advising resources when the toolkit reveals course sequence, major, or prerequisite questions.",
    href: "https://advising.psu.edu/",
    icon: GraduationCap,
  },
  {
    title: "Future Chapter Kit",
    description: "Request a Penn State chapter lead and swap this template with real local people and resources.",
    href: "/chapters/new",
    icon: Users,
  },
] as const;

export const questionCategories = [
  "Math",
  "Computer Science",
  "Engineering",
  "Chemistry",
  "Biology",
  "Physics",
  "Pre-health",
  "Data science",
  "Environmental science",
  "Course planning",
  "Professor or class tips",
  "Academic advising direction",
  "Research or lab opportunity",
  "Start a chapter",
] as const;

export const mentorRoutes = [
  {
    label: "Math",
    owner: "Future of STEM math review",
    description: "Calculus, algebra, statistics, placement, or study-plan questions.",
  },
  {
    label: "Computer Science",
    owner: "Future of STEM computer science review",
    description: "Coding classes, labs, projects, debugging, or schedule strategy.",
  },
  {
    label: "Chemistry",
    owner: "Future of STEM chemistry review",
    description: "General chemistry, organic chemistry, labs, study plans, and professor tips.",
  },
  {
    label: "Biology",
    owner: "Future of STEM biology review",
    description: "Intro biology, pre-health classes, labs, memorization, and exam prep.",
  },
  {
    label: "Physics",
    owner: "Future of STEM physics review",
    description: "Mechanics, electricity and magnetism, labs, problem-solving, and exam prep.",
  },
  {
    label: "Engineering",
    owner: "Future of STEM engineering review",
    description: "First-year engineering, major fit, workload, teams, and prerequisites.",
  },
  {
    label: "Pre-health",
    owner: "Future of STEM pre-health review",
    description: "Course planning, MCAT prep direction, volunteer/research questions, and class sequencing.",
  },
  {
    label: "Professor or class tips",
    owner: "Future of STEM class review",
    description: "What to expect from a professor, how to prepare, and what matters in the class.",
  },
  {
    label: "Course planning",
    owner: "Future of STEM semester planning review",
    description: "Syllabus confusion, due-date overload, schedule conflicts, and exports.",
  },
  {
    label: "Academic advising direction",
    owner: "Official advising or Future of STEM review",
    description: "When the best answer is where to go at the school, not peer advice.",
  },
  {
    label: "Major or career",
    owner: "Future of STEM major and career review",
    description: "Choosing a STEM path, comparing majors, and finding next steps.",
  },
  {
    label: "Research or lab opportunity",
    owner: "Future of STEM research and lab review",
    description: "How to approach labs, professors, projects, and undergraduate research.",
  },
  {
    label: "Start a chapter",
    owner: "Future of STEM chapter review",
    description: "Bring the same tools and local resource format to another campus.",
  },
] as const;

export const chapterSteps = [
  {
    title: "Name the campus",
    description: "Start with a simple school page and the same tools-first layout.",
    icon: MapPinned,
  },
  {
    title: "Add local resources",
    description: "Link calendars, advising, tutoring, Canvas, and student support resources.",
    icon: FileQuestion,
  },
  {
    title: "Add real leaders",
    description: "Replace placeholders with member photos, contacts, and mentor routing.",
    icon: Users,
  },
] as const;

