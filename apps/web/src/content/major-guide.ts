import { clemsonMajorCareerPaths, type ClemsonMajorCareerPath } from "@/content/clemson-major-career-paths";
import { nationalEvidenceRelease } from "@/content/major-discovery-evidence-data";
import { jobNeeds, jobs, jobUrl } from "@/content/major-jobs";
import { notesFor, programFor } from "@/content/major-notes";
import { expandedNationalMajorOutcomes } from "@/content/national-major-outcomes-expanded";
import { getSchoolMajorRecord } from "@/content/school-major-directory";
import type { SchoolMajor } from "@/content/school-major-directory-types";
import { verifiedContentSources } from "@/content/source-registry";

const sourceUrl = (id: string) => verifiedContentSources.find((source) => source.id === id)!.url;
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const percent = (value: number) => `${value.toFixed(1)}%`;

/** The Bank's names for its groups, where they aren't plain English or say the same thing as the major. */
const groupNames: Record<string, string> = {
  "Miscellaneous Engineering": "smaller engineering majors",
  "Miscellaneous Biological Science": "smaller biology majors",
  "Miscellaneous Physical Sciences": "smaller physical science majors",
  "Information Systems & Management": "information systems",
};
const sameThing: Record<string, readonly string[]> = {
  Biology: ["Biological Sciences"],
  Mathematics: ["Mathematical Sciences"],
  "Construction Services": ["Construction Science and Management"],
  "Aerospace Engineering": ["Aerospace Engineering Sciences"],
  "Nutrition Sciences": ["Nutritional Science"],
  "Earth Sciences": ["Earth Science"],
};

export interface GuideJob {
  title: string;
  href?: string;
  /** "more school" or "nursing degree", for jobs this degree alone doesn't get you. */
  needs?: string;
}

export interface MajorGuide {
  line: string;
  /** "Classes include …", or nothing where nobody has read the school's page. */
  classes?: string;
  jobs: {
    title: "Most common jobs" | "Related jobs";
    list: readonly GuideJob[];
    /** Whose jobs these are, for the ones counted in a survey. */
    who?: string;
    source?: string;
  };
  numbers?: {
    early: string;
    mid: string;
    unemployed: string;
    noDegreeNeeded: string;
    graduateDegree: string;
    /** Set where the figures are for a group that isn't quite this major. */
    group?: string;
    source: string;
  };
  similar: readonly SchoolMajor[];
  know: string;
  ask: readonly string[];
}

/** Lower case, unless the word is a name or initials: "DNA and proteins", "Earth science". */
const inSentence = (text: string) => (/^([A-Z]{2}|Earth|El |X-ray)/.test(text) ? text : text[0].toLowerCase() + text.slice(1));
const list = (items: readonly string[]) => {
  const words = items.map(inSentence);
  const joint = words.some((word) => word.includes(",")) ? "; " : ", ";
  // "Structures, roads and traffic, and water systems": the comma shows which "and" is the last one.
  const last = words.some((word) => word.includes(" and ")) ? `${joint}and ` : " and ";
  return `${words.slice(0, -1).join(joint)}${last}${words.at(-1)}`;
};

export function guideFor(major: SchoolMajor): MajorGuide {
  const notes = notesFor(major.id);
  const survey: ClemsonMajorCareerPath | undefined = major.schoolId === "clemson" ? clemsonMajorCareerPaths[major.id as keyof typeof clemsonMajorCareerPaths] : undefined;
  const outcome = major.group && expandedNationalMajorOutcomes[major.group];
  const exact = !major.group || major.group === major.name || sameThing[major.group]?.includes(major.name);
  const withNeeds = (title: string, href?: string): GuideJob => ({ title, href, needs: jobNeeds(title, programFor(major.id)) });
  return {
    line: notes.line,
    classes: major.study.length ? `Classes include ${list(major.study)}.` : undefined,
    jobs: survey ? {
      title: "Most common jobs",
      list: survey.positions.map((position) => withNeeds(position.title, position.profileUrl ?? `https://www.mynextmove.org/profile/summary/${position.socCode}`)),
      who: survey.censusFieldLabel.replaceAll(" + ", " or ").toLowerCase(),
      source: sourceUrl("acs-pums-2018-2024-career-paths"),
    } : { title: "Related jobs", list: notes.jobs.map((id) => withNeeds(jobs[id].title, jobUrl(jobs[id]))) },
    numbers: outcome ? {
      early: money.format(outcome.earlyCareerMedianWage),
      mid: money.format(outcome.midCareerMedianWage),
      unemployed: percent(outcome.unemploymentRate),
      noDegreeNeeded: percent(outcome.underemploymentRate),
      graduateDegree: percent(outcome.graduateDegreeShare),
      group: exact ? undefined : groupNames[major.group!] ?? major.group!.toLowerCase(),
      source: sourceUrl(nationalEvidenceRelease.sourceId),
    } : undefined,
    similar: major.near.map((id) => {
      const other = getSchoolMajorRecord(major.schoolId, id);
      if (!other) throw new Error(`No major called ${id} at ${major.schoolId}`);
      return other;
    }),
    know: notes.know,
    ask: notes.ask,
  };
}
