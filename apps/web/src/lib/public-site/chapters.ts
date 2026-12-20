/**
 * One record per Future of STEM chapter.
 *
 * To change who receives a chapter's emails, edit its `recipients` lists below.
 * Each list can hold more than one address, for example a president plus a club inbox.
 * To add a fifth chapter, copy a record, change its values and add its page under src/app/schools.
 */

export type ChapterId = "clemson" | "mcphs" | "umass-lowell" | "cu-boulder";

export interface PhotoCredit {
  /** Person or account named on the source page. */
  author: string;
  /** Licence name exactly as the source states it, e.g. "CC BY 4.0" or "Public domain". */
  license: string;
  /** Licence deed, when the licence has one. */
  licenseUrl?: string;
  /** The photo's page on Wikimedia Commons (or other source). */
  sourceUrl: string;
}

export interface ChapterPhoto {
  /** Cropped for the campus card: 720 x 585. */
  card: string;
  /** Cropped for the chapter page hero (near square), when the page uses its own crop. */
  hero?: string;
  alt: string;
  credit: PhotoCredit;
}

export interface ChapterRecord {
  id: ChapterId;
  /** Label on the campus card. */
  cardName: string;
  /** Name used in headings, e.g. "Future of STEM at MCPHS Boston." */
  name: string;
  fullName: string;
  /** Extra words that should match this chapter in campus search. */
  aliases: string;
  href: `/schools/${ChapterId}`;
  status: "founding" | "new";
  cardColor: string;
  president: string;
  /** 4:5 photo in public/leadership (900 x 1125). Leave out to show initials. */
  presidentPortrait?: string;
  join: {
    label: string;
    href: string;
    /** False when the link is the school's club directory because the chapter's own page isn't listed yet. */
    isChapterPage: boolean;
  };
  photo: ChapterPhoto;
  recipients: {
    presentations: string[];
  };
}

/** Default inbox for anything that isn't tied to one chapter. */
export const NATIONAL_RECIPIENTS = ["nielsr@clemson.edu"];

/** Who receives Start a chapter requests. */
export const CHAPTER_REQUEST_RECIPIENTS = ["nielsr@clemson.edu"];

export const chapters: readonly ChapterRecord[] = [
  {
    id: "clemson",
    cardName: "Clemson",
    name: "Clemson",
    fullName: "Clemson University",
    aliases: "Clemson South Carolina",
    href: "/schools/clemson",
    status: "founding",
    cardColor: "#f7b674",
    president: "Niels Restrepo",
    join: {
      label: "Join on TigerQuest",
      href: "https://clemson.campuslabs.com/engage/organization/futureofstem",
      isChapterPage: true,
    },
    photo: {
      card: "/chapters/photos/clemson-card.webp",
      alt: "Tillman Hall's clocktower at Clemson University",
      credit: {
        author: "Indies1",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Clemson_University_-_Clocktower,_Tillman_Hall.jpg",
      },
    },
    recipients: { presentations: ["nielsr@clemson.edu"] },
  },
  {
    id: "mcphs",
    cardName: "MCPHS",
    name: "MCPHS Boston",
    fullName: "MCPHS Boston",
    aliases: "MCPHS Boston Massachusetts College of Pharmacy and Health Sciences",
    href: "/schools/mcphs",
    status: "new",
    cardColor: "#eeb1bf",
    president: "Micheal McNaught",
    presidentPortrait: "/leadership/micheal-mcnaught.webp",
    join: {
      label: "Find MCPHS clubs",
      href: "https://mcphs.campusgroups.com/club_signup",
      isChapterPage: false,
    },
    photo: {
      card: "/chapters/photos/mcphs-card.webp",
      hero: "/chapters/photos/mcphs-hero.webp",
      alt: "MCPHS building on a Boston street",
      credit: {
        author: "ajay_suresh",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
        sourceUrl:
          "https://commons.wikimedia.org/wiki/File:Massachusetts_College_of_Pharmacy_and_Health_Sciences_(MCPHS)_(54954488309).jpg",
      },
    },
    recipients: { presentations: ["nielsr@clemson.edu"] },
  },
  {
    id: "umass-lowell",
    cardName: "UMass Lowell",
    name: "UMass Lowell",
    fullName: "UMass Lowell",
    aliases: "UMass Lowell University of Massachusetts Lowell UML",
    href: "/schools/umass-lowell",
    status: "new",
    cardColor: "#a5cce2",
    president: "James Sciacca",
    presidentPortrait: "/leadership/james-sciacca.webp",
    join: {
      label: "Join on CampusGroups",
      href: "https://uml.campusgroups.com/FOS/",
      isChapterPage: true,
    },
    photo: {
      card: "/chapters/photos/lowell-card.webp",
      hero: "/chapters/photos/lowell-hero.webp",
      alt: "Wannalancit Mills, a brick mill building at UMass Lowell",
      credit: {
        author: "Daderot",
        license: "Public domain",
        sourceUrl:
          "https://commons.wikimedia.org/wiki/File:Wannalancit_Mills_-_University_of_Massachusetts_Lowell_-_DSC00092.JPG",
      },
    },
    recipients: { presentations: ["nielsr@clemson.edu"] },
  },
  {
    id: "cu-boulder",
    cardName: "Boulder",
    name: "CU Boulder",
    fullName: "University of Colorado Boulder",
    aliases: "CU Boulder University of Colorado Boulder Colorado",
    href: "/schools/cu-boulder",
    status: "new",
    cardColor: "#f3d692",
    president: "Aiden Paquette",
    presidentPortrait: "/leadership/aiden-paquette.webp",
    join: {
      label: "Join on BuffConnect",
      href: "https://buffconnect.colorado.edu/FOS/",
      isChapterPage: true,
    },
    photo: {
      card: "/chapters/photos/boulder-card.webp",
      hero: "/chapters/photos/boulder-hero.webp",
      alt: "Red-roofed sandstone buildings at CU Boulder with the Flatirons behind",
      credit: {
        author: "Dave Dugdale",
        license: "CC BY-SA 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:CU_Boulder_Campus_(7570550358).jpg",
      },
    },
    recipients: { presentations: ["nielsr@clemson.edu"] },
  },
];

export function getChapter(id: ChapterId): ChapterRecord {
  const chapter = chapters.find((record) => record.id === id);
  if (!chapter) throw new Error(`Unknown chapter: ${id}`);
  return chapter;
}

export function isChapterId(value: string): value is ChapterId {
  return chapters.some((record) => record.id === value);
}

/** Addresses joined for a mailto: link. */
export function mailtoRecipients(addresses: readonly string[]) {
  return addresses.map((address) => address.trim()).filter(Boolean).join(",");
}
