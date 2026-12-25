# How the site looks and why

Someone who knows the original site should recognise it straight away. These are the parts that make it Future of STEM.

## Who it's for, in order

1. Teachers and counsellors: what a talk is, that it's free, and how to ask for one.
2. High school students: majors, and a college student to ask.
3. College students: join their chapter, start one, or use the tools.

## Keep

- **The logo and its orbit.** `OrionMark` is the big logo on Home and Request a talk, drawn in the page so it always loads. It swirls in on Home and glows on hover or tap. `Orbits` draws the rings behind headings, and on the Page not found screen a node has left its path.
- **Graph paper** behind headings (`--grid` in `globals.css`).
- **Flat colour, ink outlines, hard offset shadows.** No gradients, blur or soft grey shadows.
- **Teal, mint, gold and red** on warm paper. Each chapter and each group of majors has its own flat colour.
- **Very large Bricolage Grotesque headings.** Everything else is Instrument Sans.

## Type

| Class | Use |
| --- | --- |
| `.h1` | One per page |
| `.h2` | Section headings |
| `.h3` | Smaller headings inside a section |
| `.lead` | One sentence under a heading, at most |
| `.note` | Small print under a field or figure |

Body text is 17 px and never smaller than 15 px. Use these before adding a new size.

## Buttons and links

- `.btn` is the page's one main action. On student pages the header's "Request a talk" turns into an outline (`cta="quiet"`), so it doesn't compete. Its colours come from `--btn-bg`, `--btn-fg`, `--btn-line` and `--btn-sh`, which a page can change.
- `.btn-2` is a second choice. `.txt` is a quiet link with a full tap area. `.link` is a link inside a sentence.
- Every tap target is at least 44 px tall.

## Spacing

`--edge` is the gap at the sides, `--sec` the space above and below a section. Both grow with the screen, so pages don't set their own.

## Leave out

Small capital-letter labels, status pills, middle dots between facts, long dashes, sentences that describe the website, and photo credits. Majors keep the live site's cards, because a list of majors is what cards are good at.

## Words

A friendly, direct college student. Short, specific and useful. Read it out loud: if you wouldn't say it to a teacher, change it. Don't add numbers, quotes, names, schools or reply times that Niels hasn't confirmed.
