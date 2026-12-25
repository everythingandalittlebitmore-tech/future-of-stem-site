# Progress on the `final` branch

Plan and mockups: approved by Niels on 24 December 2026. Work in `apps/web`. Needs Node 24.

## Decisions

- **One design system.** Tokens, type, buttons, fields, header, menu and footer are in `src/app/globals.css`. Each page's own styles are in `src/styles`, scoped to that page's class. Tailwind and the old component library are no longer loaded on any page.
- **Two fonts** (Bricolage Grotesque, Instrument Sans), loaded with `next/font` from `src/fonts`.
- **Every form goes to one list**, `FORM_RECIPIENTS` in `src/lib/public-site/chapters.ts`. No chapter routing, ZIP code or chapter picker.
- **One email setting is enough to test:** `RESEND_API_KEY`. Without `FOS_FROM_EMAIL`, mail comes from Resend's own test sender, which only delivers to the address the Resend account was opened with.
- **"Request sent" only shows when the email service accepted the message.**
- **Drafts** are kept in this browser tab (`sessionStorage`), so a refresh or the back button loses nothing. After sending, a refresh still says "Request sent" so nobody sends twice. All of it goes when the tab closes, in case the computer is shared.
- **Fields are uncontrolled on purpose**, so text typed before the page's script loads on a slow phone isn't wiped.
- **Old addresses** are one list in `next.config.ts`. The two planners redirect temporarily because they may come back.
- **Planners** are saved, working, on the `archive/planners` branch (the site as it was at `5979fc6`).
- **New chapters:** MCPHS Boston, UMass Lowell and CU Boulder are all shown as starting in spring 2027.
- **Joining at MCPHS** is by email for now. The club isn't in the MCPHS directory yet, so the old button led to a search with no results. When its page is up, change `join` in `chapters.ts`.
- **Major pages** are written by hand for all 67 programs. The study topics and jobs used to come from a national category, so Plastics Engineering listed ceramics. Each job links to My Next Move.
- **Majors search** knows everyday words ("I like animals", "PT", "cooking") and ranks the best match first. The words are in `major-facts.ts`.
- **MCPHS photo** shows Boston from above, because no credit-free photo of the building was found.
- **Form code is one small file per job.** `src/lib/public-site/contact.ts` says what each form sends and writes the email, `src/app/api/contact/route.ts` sends it. The Gmail sender and the per-major answer list are gone because everything goes to Niels.
- **Class numbers were corrected** against Clemson's own curriculum sheets. The old page had Dynamics as ME 2050 (that's Statics; Dynamics is ME 2060), mass and energy balances as CHE 2200 (it's CHE 2110) and biomaterials as BIOE 3700 (it's BIOE 3020). Links that opened a search page now open the course itself.
- **Semester Setup starts on the coming term** instead of always Fall 2026. Penn State is gone. MCPHS and CU Boulder students use "Other".
- **Tab icon** is now made from the logo. It was the default Vercel triangle.
- **Removed for good from this branch:** Tailwind, the old component library, the old Semester Command Center, the unused database files, and photos that needed a credit. All of it is on `archive/planners`.

## Done

- [x] Every page, form and state built, pushed and on the preview
- [x] Final review: a fresh reviewer went through the site as five visitors, then a page-by-page look at 360 to 1536 px beside the original screenshots
- [x] Everything found was fixed, then the whole site was looked at again
- [x] 43 unit tests and 99 browser tests, at 320 to 1536 px, with accessibility checks on every page
- [x] All four forms checked: empty, bad email, typo, refresh, slow, double tap, failed send, sent, wrong address fixed, send another
- [x] Safari's engine: every page, a refresh halfway through the form, and a send
- [x] Page weight: every page is about 620 KB or less, scrolled to the end

## Next

- [ ] Go live, when Niels says so: `docs/go-live.md`
- [ ] From Niels: spring 2027 confirmed for all three new chapters, a real MCPHS photo, and phone photos of Micheal, James, Aiden and Drake if theirs were edited (all four show the same clothes and background)
- [ ] Optional: Google Sheet backup

## Good to know

- `next start` on a laptop can get stuck on a picture if a request for it is cut off halfway. Restarting fixes it. Vercel resizes pictures its own way, so the real site isn't affected.
