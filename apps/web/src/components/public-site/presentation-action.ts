const subject = "School presentation inquiry for Future of STEM at Clemson";
const body = [
  "Hello Clemson Future of STEM team,",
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

export function presentationHref() {
  return `mailto:nielsr@clemson.edu?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
