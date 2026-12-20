import { getChapter, mailtoRecipients, NATIONAL_RECIPIENTS, type ChapterId } from "@/lib/public-site/chapters";

function draftBody(greeting: string) {
  return [
    greeting,
    "",
    "I’d like to discuss a STEM presentation for my class.",
    "",
    "School and contact name:",
    "Student grade levels:",
    "Approximate group size:",
    "Topic or questions our students are interested in:",
    "Possible dates and times (including time zone):",
    "Visitor requirements:",
    "",
    "Would any of these work for your chapter?",
    "",
    "Thank you,",
  ].join("\r\n");
}

/**
 * Email draft for a presentation request.
 * With a chapter, it goes to that chapter's recipients; without one, to the national inbox.
 */
export function presentationHref(chapterId?: ChapterId) {
  const chapter = chapterId ? getChapter(chapterId) : null;
  const to = mailtoRecipients(chapter ? chapter.recipients.presentations : NATIONAL_RECIPIENTS);
  const subject = chapter
    ? `School presentation inquiry for Future of STEM at ${chapter.name}`
    : "School presentation inquiry for Future of STEM";
  const greeting = chapter ? `Hello ${chapter.name} Future of STEM team,` : "Hello Future of STEM team,";
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draftBody(greeting))}`;
}
