# Future of STEM website

The site for [futureofstem.site](https://futureofstem.site). It's a Next.js app in `apps/web` and needs Node 24.

```sh
cd apps/web
npm ci
npm run dev
```

## Where things are

| To change | Look in |
| --- | --- |
| Chapters, people, join links, who gets form emails | `src/lib/public-site/chapters.ts` |
| Words on a chapter page | `src/lib/public-site/chapter-pages.ts` |
| Tab titles and search descriptions | `src/lib/site.ts` |
| What each major is like | `src/content/major-notes.ts` |
| What you'd study, jobs, close majors, search words | `src/content/major-facts.ts` |
| What each job is and what it takes | `src/content/major-jobs.ts` |
| Which majors each school has | `src/content/school-major-directory.ts` |
| Classes on the Class help page | `src/content/class-help.ts` |
| What the form emails say | `src/lib/public-site/contact.ts` |
| Colours, type, buttons, form fields | `src/app/globals.css` (rules in `DESIGN.md`) |
| Old addresses that redirect | `next.config.ts` |

## Settings

Set these in Vercel under **Settings > Environment Variables**. Never put them in the code.

| Name | What it's for |
| --- | --- |
| `RESEND_API_KEY` | Needed. Lets the forms send email. |
| `FOS_FROM_EMAIL` | Needed before launch. The sender, such as `Future of STEM <hello@futureofstem.site>`, once the domain is verified in Resend. Without it, mail comes from Resend's test sender, which only reaches the address the Resend account was opened with. |
| `FOS_SHEET_URL` | Optional. Also saves requests to a Google Sheet. See `docs/google-sheet-backup.md`. |

`/api/contact` shows `"available": true` once the key is in place. Opening it never sends anything.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run e2e
```

Moving the site to futureofstem.site: `docs/go-live.md`.

The Grade Planner and Registration Planner are saved, working, on the `archive/planners` branch.
