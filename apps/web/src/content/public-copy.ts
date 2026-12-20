import { formatReviewedDate, providerReviewDates } from "@/content/content-review-dates";

const providerCheckedLabel = formatReviewedDate(providerReviewDates.verifiedAt);

export const approvedProductTerms = {
  ask: "Ask Future of STEM",
  askAction: "Send a question",
  semesterTool: "Semester Command Center",
  registrationTool: "Registration Planner",
  manualUtilities: "Manual downloads",
} as const;

export const approvedTrustCopy = {
  independentProject:
    "Future of STEM is an independent student project. It is not affiliated with or endorsed by Clemson University or any other university.",
  localProcessing:
    "Your original semester files and extracted text stay in this browser unless you choose to send a packet to another service.",
  contactProcessing:
    "When you submit a contact form, the details you enter are sent through Future of STEM\u2019s email provider.",
  geminiAccess:
    "File upload requires sign-in. Future of STEM does not charge a fee. Provider access and limits were last checked " + providerCheckedLabel + ".",
  duckAiAccess:
    "Duck.ai offers a no-sign-in option. Future of STEM does not charge a fee. Provider access and privacy terms were last checked " + providerCheckedLabel + ".",
  pageCount: "Page count checked locally.",
  duckPacketLimit:
    "Duck.ai Free accepts PDF uploads up to 15 pages. Provider limits were last checked " + providerCheckedLabel + ".",
  localCompilation:
    "Packet creation happens on this device. Future of STEM does not charge a fee.",
} as const;

export const campusSupportCopy = {
  clemson:
    "Clemson tools are available now. Future of STEM reviews questions and routes them to a verified campus responder when one is available.",
  "penn-state":
    "Penn State tools are available now. Until verified Penn State responders join, the Future of STEM founding team reviews questions.",
  "umass-lowell":
    "UMass Lowell tools are available now. Verified local responders are still being recruited, so the founding team reviews questions.",
} as const;

export const majorGuideDraftCopy = {
  label: "Guide in review",
  summary:
    "This major remains in the directory, but its detailed guide is not published. Use the official curriculum and government career sources while Future of STEM completes review.",
} as const;

export const publicTerminology = {
  artificialIntelligence: {
    firstUse: "artificial intelligence (AI)",
    short: "AI",
  },
  calendarFile: {
    firstUse: "calendar file (.ics)",
    short: ".ics file",
  },
  backupFile: {
    firstUse: "backup file (JSON)",
    short: "JSON backup",
  },
  downloadBundle: {
    firstUse: "download bundle (ZIP)",
    short: "ZIP download",
  },
  portableDocument: {
    firstUse: "Portable Document Format (PDF)",
    short: "PDF",
  },
} as const;

export const publicStatusCopy = {
  sending: "Sending\u2026",
  buildingPacket: "Building packet\u2026",
} as const;

export const privacySummaryCopy = {
  opener:
    "Most semester-planning work stays in your browser. Information leaves your device only when you submit a contact form or choose an outside service.",
  localFiles:
    "Original semester files and extracted text remain in browser memory. Structured semester details can stay in browser storage until you clear them.",
  outsideServices:
    "You choose whether to send information through email, an artificial intelligence (AI) provider, or a calendar provider. Each service applies its own terms.",
} as const;

export const homeMissionCopy = {
  statement:
    "Future of STEM helps students decide what to do first when classes, deadlines, and school resources feel disorganized.",
  attribution: "Why this student project exists",
} as const;
