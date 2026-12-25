# How the site looks and why

Someone who knows the original site should recognise it straight away. These are the parts that make it Future of STEM.

## Who it's for, in order

1. Teachers and counsellors: what a talk is, that it's free, and how to ask for one.
2. High school students: majors, and a college student to ask.
3. College students: join their chapter, start one, or use the tools.

## Keep

- **The orbit.** The logo's rings and nodes are the site's one illustration. `Orbits` draws them behind headings, `OrbitLogo` is the big one on Home, and on the Page not found screen a node has left its path.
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

Body text is 17 px and never smaller than 15 px.

## Buttons and links

- `.btn` is the page's one main action. On student pages the header's "Request a talk" turns into an outline (`cta="quiet"`), so it doesn't compete. Its colours come from `--btn-bg`, `--btn-fg`, `--btn-line` and `--btn-sh`, which a page can change.
- `.btn-2` is a second choice. `.txt` is a quiet link with a full tap area. `.link` is a link inside a sentence.
- Every tap target is at least 44 px tall.

## Spacing

`--edge` is the gap at the sides, `--sec` the space above and below a section. Both grow with the screen, so pages don't set their own.

## Leave out

Rows of identical cards, icon tiles, small capital-letter labels, status pills, middle dots between facts, sentences that describe the website, and photo credits. Photos have to be sharp, real and free to use without a credit.

## Words

A friendly, direct college student. Short, specific and useful. Don't add numbers, quotes, names, schools or reply times that Niels hasn't confirmed.
