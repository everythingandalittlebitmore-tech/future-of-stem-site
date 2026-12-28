# Going live at futureofstem.site

**Live since December 28, 2026, 2:35 am Eastern,** on Niels's go-ahead. The live build is `dpl_FqCUdbWtPQ2xzKrpoJaa3UXHRBWc` in `web`, from commit `7e3a9c0`. Right after, all 143 pages in the sitemap and 8 old addresses loaded, `www` moved to the main address, phone size had no sideways scroll, and a test request went out from the live form.

Still to do: Niels confirms the test emails arrived, sets up Search Console, and connects `web` to this repo (section 3).

To publish a later change, repeat sections 1 and 2 with the new commit, each with Niels's yes.

The live Vercel project, `web`, already has the domain and a working `RESEND_API_KEY`. So the new site goes live inside `web`. Nobody copies a key, the domain doesn't move, and the old version stays there to switch back to.

| | Vercel project | Repo |
| --- | --- | --- |
| Live | `web` | `future-of-stem-web` |
| Previews of the new site | `future-of-stem-redesign-test` | this one |

## 1. Build it hidden (done December 28, 2026)

The first hidden builds were tested here. (An earlier one, `dpl_HyN4uyRSDS93Gr8FTU2gxkSESVGh`, sent the four test emails. Since then: wording, the team page, and what search engines read. The forms and email are the same.) Email is on, all four test forms were accepted, every address in the old sitemap lands on a page, and futureofstem.site kept showing the old site.

1. In `web`, check that **Auto-assign Custom Production Domains** is off, so a new build can't reach visitors by itself. (It has been since September 15, 2026.)
2. Make a production build of `final` from this repo in `web`, with the root folder `apps/web`. Visitors still see the old site.
3. On the hidden build's own address, `/api/contact` should say `"available": true`.
4. Send one test from each of the four forms to nielsr@clemson.edu. Check they arrive, aren't in spam, and that Reply goes to the person who wrote. Mail comes from `hello@mail.futureofstem.site`, because that's the address Resend is set up for.

## 2. Switch over (needs a second yes)

Promote the hidden build in `web`.

Then check on a phone at futureofstem.site: Home, a chapter, a major and Request a talk open with the padlock, and `www.futureofstem.site`, `/start` and `/stem-majors` land on the right pages.

## 3. Right after

0. So Google reads the new pages soon, Niels opens [Search Console](https://search.google.com/search-console), adds futureofstem.site, submits `https://futureofstem.site/sitemap.xml`, and asks it to index `/`, `/team` and the six pages under `/team/`. The full plan is the "Google and the team" tab of the plan document.
1. In `web`, open **Settings > Git**, disconnect `future-of-stem-web` and connect this repo, so later changes come from here. Until that's done, new work here has to be built in `web` by hand, the way step 1 does it. A push to the old repo can't replace the live site, because automatic go-live is off.
2. On GitHub, open a pull request from `final` into `main` and choose **Squash and merge**. (Squash, because one commit on `final` briefly held two large files that don't belong in `main`.)

## Going back

In `web`, open **Deployments**, find `dpl_EschmhR5Wvs9weBNQqFmE4oJyShu` (the old site) and choose **Instant Rollback**. On this free plan, that only reaches the version that was live just before. If the new site has been published more than once, choose **Promote to Production** on the old one instead.

## If `web` can't build this repo

Make a new Resend key with **Sending access**, add it as `RESEND_API_KEY` in `future-of-stem-redesign-test` for Production and Preview, run the four tests on the preview, merge `final` into `main`, then move the domain from `web` to that project.
