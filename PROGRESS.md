# Progress on the `final` branch

Plan and mockups: approved by Niels on 24 December 2026. Work in `apps/web`. Needs Node 24.

## Decisions

- **One design system.** Tokens, type, buttons, fields, header, menu and footer are in `src/app/globals.css`. Each page's own styles are in `src/styles`, scoped to that page's class. Tailwind and the old component library are no longer loaded on any page.
- **Two fonts** (Bricolage Grotesque, Instrument Sans), loaded with `next/font` from `src/fonts`.
- **Every form goes to one list**, `FORM_RECIPIENTS` in `src/lib/public-site/chapters.ts`. No chapter routing, ZIP code or chapter picker.
- **One email setting is enough to test:** `RESEND_API_KEY`. Without `FOS_FROM_EMAIL`, mail comes from Resend's own test sender, which only delivers to the address the Resend account was opened with.
- **"Request sent" only shows when the email service accepted the message.**
- **Drafts** are kept in this browser tab (`sessionStorage`), so a refresh or the back button loses nothing. They clear after sending or when the tab closes, in case the computer is shared.
- **Fields are uncontrolled on purpose**, so text typed before the page's script loads on a slow phone isn't wiped.
- **Old addresses** are one list in `next.config.ts`. The two planners redirect temporarily because they may come back.
- **Planners** are saved, working, on the `archive/planners` branch (the site as it was at `5979fc6`).
- **New chapters:** MCPHS Boston, UMass Lowell and CU Boulder are all shown as starting in spring 2027.
- **MCPHS photo** shows Boston from above, because no credit-free photo of the building was found.

## Done

- [x] Shared system, header, phone menu, footer
- [x] Request a talk, Start a chapter, Ask a student, Feedback
- [x] Home
- [x] Chapter pages

## Next

- [ ] Majors and each major
- [ ] Tools, Semester Setup, Class help
- [ ] Privacy, Page not found, share picture
- [ ] Remove code the new pages replaced, update tests and docs
- [ ] Full check at five widths, keyboard, screen reader, slow connection, Safari's engine
- [ ] Push, preview link, before and after pictures
