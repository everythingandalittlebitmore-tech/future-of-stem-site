import type { MajorListing } from "@/content/all-majors";

/** Words people type around the thing they mean: "I like animals", "jobs with math". */
const filler = new Set("a about an and anything am at be become becoming career careers do doing for fun getting go good i im in into is it job jobs kind like liking love loves major majors me my of on or really some something stuff study studying that the thing things to very want wanna what with work working would".split(" "));

export const searchWords = (query: string) => {
  const typed = query.toLowerCase().replace(/['’]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
  const kept = typed.filter((word) => !filler.has(word));
  return kept.length ? kept : typed;
};

/** "I hate math" shouldn't list math majors. */
export const avoidsMath = (query: string) => /\b(hate|hates|no|not|without|less|bad at|dont like|don['’]t like|suck at|avoid)\b.*\bmath/i.test(query);

const stem = (word: string) => (word.length > 4 ? word.replace(/(ing|ers|er|ies|s|e|y)$/, "") : word);

function fit(text: string, word: string) {
  const list = text.split(" ");
  if (list.includes(word)) return 2;
  const start = stem(word);
  // Three letters or fewer, like "art", only count as a whole word. Otherwise they'd find "artificial".
  return word.length > 3 && list.some((entry) => entry.startsWith(start)) ? 1 : 0;
}

const nameOf = (major: MajorListing) => major.name.toLowerCase().replace(/[^a-z0-9]+/g, " ");

/**
 * Majors that match every word. The name counts most, then what people call it, then its topics and jobs.
 * Ties go to the major where the word comes up first, so each list in major-facts.ts starts with what it's best known for.
 */
export function searchMajors(majors: readonly MajorListing[], query: string): MajorListing[] {
  const words = searchWords(query);
  if (!words.length) return [...majors];
  const score = (major: MajorListing, words: readonly string[]) => {
    const name = nameOf(major);
    let total = 0;
    for (const word of words) {
      const best = Math.max(fit(name, word) && 10 + fit(name, word), fit(major.also, word) && 5 + fit(major.also, word), fit(major.words, word));
      if (!best) return 0;
      const place = major.also.split(" ").indexOf(word);
      total += best + (place < 0 ? 0 : 1 / (place + 2));
    }
    return total;
  };
  const rank = (words: readonly string[]) => majors
    .map((major) => ({ major, points: score(major, words) }))
    .filter((entry) => entry.points)
    .sort((a, b) => b.points - a.points)
    .map((entry) => entry.major);
  const all = rank(words);
  if (all.length) return all;
  // Someone still typing: "com" should already find Computer Science.
  const last = words.at(-1)!;
  const started = majors.filter((major) => major.name.toLowerCase().split(/[^a-z0-9]+/).some((part) => part.startsWith(last)));
  if (words.length === 1) return started;
  // Nothing has every word, so show what has any of them.
  return majors.filter((major) => words.some((word) => [nameOf(major), major.also, major.words].some((text) => fit(text, word) === 2)));
}
