# Future of STEM design contract

Niels's original design is the contract. New and changed pages reuse these values exactly. If a page needs something this file doesn't cover, add it here first, then build it. Don't invent a one-off.

## Who the site is for, in order

1. High school teachers and counsellors: what a talk is, that it's free, how long it takes, how to request one, what happens next.
2. High school students: majors, tools, a way to ask a college student a question.
3. College students: join their chapter, or start one.
4. Parents, partners, university staff: proof it's real (real people, real photos, real numbers).

## Main site

| Token | Value | Use |
| --- | --- | --- |
| Ink | `#16211f` (`--fos-ink`) | Text, dark footer, outlines |
| Paper | `#f6efe1` (`--fos-paper`) | Page background |
| Cream | `#fdf8ee` (`--fos-cream`) | Header, quiet sections |
| Pine teal | `#006b63` (`--fos-primary`) | Home hero, links, labels |
| Brass gold | `#d7a23a` (`--fos-gold`) | Stripe, accents |
| Signal scarlet | `#d9001b` (`--fos-red`) | Stripe, primary button shadow |
| Chalk mint | `#c8eee9` / `#83d7cf` (`--fos-mint`, `--fos-mint-deep`) | "OF" in the hero, hovers, footer label |

- **Fonts:** Bricolage Grotesque for headings and the hero, Instrument Sans for body text, Roboto Mono for small labels and buttons.
- **The stripe:** teal, mint, gold, red gradient at the top of the header and the top and bottom of the home hero. It is the brand mark; don't add it elsewhere.
- **Buttons:** square corners, 2px ink or white border, mono uppercase label, hard offset shadow (red on the hero primary, mint or ink elsewhere).
- **Home hero:** deep teal with the subtle grid, stacked FUTURE / OF / STEM with OF in mint, the orbit logo on the right.

## Chapter pages

Inter for body text and Poppins for headings. Same structure for every chapter; only the palette and content change.

| Chapter | Card colour | Deep | Accent | Accent two |
| --- | --- | --- | --- | --- |
| Clemson | `#f7b674` | `#2c1b39` | `#98431e` | `#80538f` |
| MCPHS Boston | `#eeb1bf` | `#3c1529` | `#9c3051` | `#713f70` |
| UMass Lowell | `#a5cce2` | `#163d55` | `#194b66` | `#365e82` |
| CU Boulder | `#f3d692` | `#332a1b` | `#714a10` | `#775529` |

Section order: hero, What we do, Get involved, School presentations, Campus resources, Student projects, Meet the chapter. A chapter shows a section only when its content is confirmed.

Chapter data (names, colours, photo and credit, president, join link, email recipients) lives in `apps/web/src/lib/public-site/chapters.ts`.

## Where boxes are allowed

Only where the original has them: campus cards, founder cards, chapter leader cards, form fields. Everything else is rows, columns, thin rules and space.

## Rules that keep it from looking AI-made

- No icon tiles, status pills, coloured top-border stripes, or cards inside cards.
- Small all-caps mono labels only where the original has them (two on the home page). Don't add new ones; new labels are sentence case.
- 01, 02, 03 numbering only for real steps. The home "Choose where to start" list is the one exception, because it is part of the original design.
- Real pictures only: credited photos of real places, or real screenshots of FOS pages. No boxes drawn to look like a screenshot. No stock photos of people that could pass for a real FOS visit.
- Every photo has a visible credit (author and licence, linked) and an entry in `apps/web/public/chapters/IMAGE-CREDITS.md`.
- Copy states facts only FOS could state. No invented numbers, quotes, schools, majors or years. Approved facts: talks are about 30 minutes plus about 15 of questions, free, in person, for high school students, need a TV or projector, include a take-home recap, have no fixed notice period. Clemson's first semester: 15+ presentations at 10 schools, with 200+ attendees.
- Plain verbs, sentence case, no em dashes.
- Motion only in response to a person: hover on things that are clickable, the scroll cue, confirmation after sending. Respect reduced motion.

## Checking a page

1. Screenshot before and after at 1280 and 390 px wide.
2. Compare the new page with the original side by side: same fonts, colours, header, footer, button style.
3. Keyboard through it; run the accessibility tests.
4. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and the browser tests.
