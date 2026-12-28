# Progress on the `final` branch

Plan and mockups: approved by Niels on 24 December 2026. Final version plan: approved on 25 December 2026. Work in `apps/web`. Needs Node 24.

## Decisions

- **One design system.** Tokens, type, buttons, fields, header, menu and footer are in `src/app/globals.css`. Each page's own styles are in `src/styles`, scoped to that page's class. Tailwind and the old component library are no longer loaded on any page.
- **Two fonts** (Bricolage Grotesque, Instrument Sans), loaded with `next/font` from `src/fonts`.
- **Every form goes to one list**, `FORM_RECIPIENTS` in `src/lib/public-site/chapters.ts`. No chapter routing, ZIP code or chapter picker.
- **One email setting is enough:** `RESEND_API_KEY`. Mail always comes from `hello@mail.futureofstem.site`, because Resend's records are on `mail.futureofstem.site` and not on `futureofstem.site` (checked in DNS on December 26, 2026). The old site's `FOS_FROM_EMAIL` setting is ignored.
- **"Request sent" only shows when the email service accepted the message.**
- **Drafts** are kept in this browser tab (`sessionStorage`), so a refresh or the back button loses nothing. After sending, a refresh still says "Request sent" so nobody sends twice. All of it goes when the tab closes, in case the computer is shared.
- **Fields are uncontrolled on purpose**, so text typed before the page's script loads on a slow phone isn't wiped.
- **Old addresses** are one list in `next.config.ts`. The two planners redirect temporarily because they may come back.
- **Planners** are saved, working, on the `archive/planners` branch (the site as it was at `5979fc6`).
- **New chapters:** MCPHS Boston, UMass Lowell and CU Boulder are all shown as starting in spring 2027.
- **Joining at MCPHS** is by email for now. The club isn't in the MCPHS directory yet, so the old button led to a search with no results. When its page is up, change `join` in `chapters.ts`.
- **Majors work like the live site:** pick a school, pick a subject or search, open a major. Comparing two or three is behind one link, so nobody meets it unless they want it. The subject, search, comparison and scroll spot are in the address, so Back and shared links work.
- **Four schools, 120 majors:** Clemson 39, UMass Lowell 28, MCPHS 21, CU Boulder 32. Clemson stays at `/majors`, the others are `/majors/<school>`.
- **Comparing shows only checked facts** side by side: degree, pay, unemployment and graduate school. Nothing written by us or by AI goes in that table. A major with no close national group says so instead of borrowing a number.
- **"Classes include"** only appears where the school's own page was read.
- **Related jobs outside Clemson** are picked by hand and link to My Next Move. The live site's mapped list put mechanical engineer under physics.
- **"Before you choose" is labelled as our advice.**
- **Majors search** knows everyday words ("I like animals", "PT", "cooking") and ranks the best match first. The words are in `major-facts.ts`.
- **"What college are you closest to?"** is on the request form and optional. A chapter's own page fills it in, including from the header and menu there. It goes at the start of the email subject ("UMass Lowell talk request: ...") so requests are easy to sort, and the ready-made reply mentions spring 2027 for new chapters.
- **Every email address on the site is a link** that opens an email with the subject filled in.
- **The logo is drawn in the page** (`orion-mark.tsx`), not loaded as a picture, so it's there from the first moment. It swirls in on Home and glows on hover or tap, as on the live site. With motion turned off it just shows.
- **MCPHS photo** shows Boston from above, because no credit-free photo of the building was found.
- **Form code is one small file per job.** `src/lib/public-site/contact.ts` says what each form sends and writes the email, `src/app/api/contact/route.ts` sends it. The Gmail sender and the per-major answer list are gone because everything goes to Niels.
- **Class numbers were corrected** against Clemson's own curriculum sheets. The old page had Dynamics as ME 2050 (that's Statics; Dynamics is ME 2060), mass and energy balances as CHE 2200 (it's CHE 2110) and biomaterials as BIOE 3700 (it's BIOE 3020). Links that opened a search page now open the course itself.
- **Semester Setup starts on the coming term** instead of always Fall 2026. Penn State is gone. MCPHS and CU Boulder students use "Other".
- **Tab icon** is now made from the logo. It was the default Vercel triangle.
- **One set of text sizes** on every page. Pages used to have up to 22 different text styles, now 5 to 12.
- **Removed for good from this branch:** Tailwind, the old component library, the old Semester Command Center, the unused database files, and photos that needed a credit. All of it is on `archive/planners`.

## Independent review, December 26, 2026

Five AI reviewers and one skeptic went through the site without knowing how it was built, then three new ones after the fixes. Each claim needed proof and was checked again before anything changed. The plan is in the "Final updates" tab of the plan document.

- **Far-away schools aren't promised a visit.** "None of these" says so on the page, and the ready-made reply asks how far they are. New chapters mention spring 2027. No college picked means no promise of a day.
- **One email rule** (`src/lib/public-site/email.ts`) for the page and the server. It tidies pasted extras like `Name <email>`. Before, some typos only got "That didn't send".
- **No lost taps.** Errors appear a moment after someone leaves a box, so the page can't move under a finger.
- **Jobs that take more school say so** ("+ more school", "+ nursing degree"), from the Bureau of Labor Statistics. The list and its sources are in `major-jobs.ts`.
- **Pay counts full-time workers with only a bachelor's degree**, and the page says that. "After college" says the numbers are national and which ages they count. Both come from the New York Fed's own notes.
- **Pay groups match the jobs** for Agricultural Education, Automotive Engineering, and Plant and Environmental Sciences.
- **Search forgives misspellings** and keeps the words when someone switches college.
- **A question about a major arrives with its college**, since Nursing isn't the same everywhere.
- **Looks:** footer logo and slogan, the logo circle on phones, "Other chapters" label, Semester Setup steps and two unstyled buttons, compare table on tablets, Clemson's tower roof, high-contrast mode.

## No dashes, December 28, 2026

Niels wants no dashes in the wording. A browser test now checks every main page for them. Two things keep theirs: "X-ray", because that's how it's spelled, and the request in Semester Setup, because it's written for ChatGPT and changing it could break the files it makes.

## Google and the team, December 28, 2026

Niels wants Google's AI Overview to describe all six leaders correctly. It already did for him and Caleb, from the old home page's words and photo descriptions. Google found nothing linking Aiden, James or Michael to the club.

- **A team page and a page each.** `/team` shows all six, and `/team/aiden-paquette` and the rest are about one person. A search for "Caleb Milam Clemson" didn't bring up the club at all, so each page's title has the name, role, club and college together. Google lists staff pages like these as a proper use of its profile type.
- **Never just "president at CU Boulder".** That's the university's president. The club is always in the same line.
- **One source for the facts.** Names, roles and bios are in `chapters.ts`. The team page, chapter pages, photo descriptions and `structured-data.tsx` all use them.
- **Search descriptions name each chapter's president.**
- **"Micheal" is now "Michael",** from Niels's message and Michael's own LinkedIn.
- **Club facts only.** No hometowns, majors, grades or jobs.
- **To settle:** Google calls Drake a cofounder, from his LinkedIn. The site says treasurer.

## Left alone on purpose

- **Portraits and photos.** Niels asked for both to stay.
- **The header, the footer, chapter colours, graph paper and big headings.** They already work and they're what people recognise.
- **Semester Setup's instructions for ChatGPT.** Niels wrote and tested them and only ChatGPT reads them. Rewording could break a working tool.
- **The three clubs' layouts.** The chapter pages keep their order: join, what you'd do, the president, the other chapters.

## Done

- [x] Every page, form and state built, pushed and on the preview
- [x] Final version: majors, closest college, logo, chapters, Home, one set of text sizes, plainer words
- [x] 49 unit tests and 169 browser tests on phone and laptop, with accessibility checks on every page
- [x] Lighthouse: accessibility, best practices and search all 100. Speed 92 to 100
- [x] Looked at on Niels's own laptop, at computer and phone size
- [x] All 120 major guides opened at 320, 390, 768 and 1280 px: nothing cut off, nothing sideways
- [x] Every form sent to a pretend mailbox from every chapter, Home and the menu: right subject, right reply address
- [x] Safari's engine: every page on both sizes, filter, open, back, compare, refresh halfway through the form, and a send
- [x] Very slow internet: words show in about 1.6 seconds and nothing jumps

## Couldn't be checked from here

- 24 of the 32 CU Boulder majors have a one-line description and no list of classes, because their pages couldn't be opened. Names, degrees and links came from the 2026-2027 catalog list.
- MCPHS's pharmacy page doesn't say whether high school seniors can apply straight in, so the guide doesn't say either.
- A real email, and the site on a real iPhone.

## Next

- [x] Live at futureofstem.site since December 28, 2026: `docs/go-live.md`
- [ ] Niels: Search Console, LinkedIn titles, and connecting `web` to this repo
- [ ] Optional: Google Sheet backup

## Good to know

- `next start` on a laptop can get stuck on a picture if a request for it is cut off halfway. Restarting fixes it. Vercel resizes pictures its own way, so the real site isn't affected.
