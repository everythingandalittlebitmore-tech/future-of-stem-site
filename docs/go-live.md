# Moving to futureofstem.site

Nothing here happens until Niels says so. Everything is in the same Vercel account, and the domain's settings at Hostinger stay as they are.

| | Vercel project | Repo |
| --- | --- | --- |
| Live now | `web` | `future-of-stem-web` |
| New site | `future-of-stem-redesign-test` | this one |

## 1. Email

1. In Resend, open **Domains** and check that `futureofstem.site` says **Verified**. The live project already has a Resend key, so the account exists. If the domain isn't verified, press **Add domain** and copy the records it shows into Hostinger's DNS page.
2. In **API Keys**, create a key called `new site` with **Sending access**.
3. In Vercel, open `future-of-stem-redesign-test`, then **Settings > Environment Variables**. Add these for **Production** and **Preview**:

   | Name | Value |
   | --- | --- |
   | `RESEND_API_KEY` | the new key |
   | `FOS_FROM_EMAIL` | `Future of STEM <hello@futureofstem.site>` (it doesn't need a mailbox: replies go to whoever wrote) |

4. Redeploy the preview. `/api/contact` should say `"available": true`.
5. With Niels's yes, send one test from each form to nielsr@clemson.edu. Check they arrive, aren't in spam, and that Reply goes to the person who wrote.

## 2. Publish

1. On GitHub, open a pull request from `final` into `main` and choose **Squash and merge**. (Squash, because one commit on `final` briefly held two large files that don't belong in `main`.)
2. Vercel builds `main` to the project's own address. Check the pages and one form there.

## 3. Move the domain

Do the two halves right after each other. Visitors may see an error for a minute or so in between.

1. In `web`, open **Settings > Domains** and remove `www.futureofstem.site`, then `futureofstem.site`.
2. In `future-of-stem-redesign-test`, open **Settings > Domains** and add `futureofstem.site`. Then add `www.futureofstem.site` and set it to redirect to `futureofstem.site`.

## 4. Check

- Home, a chapter, a major and Request a talk open on a phone at futureofstem.site, with the padlock.
- `www.futureofstem.site`, `/start` and `/stem-majors` land on the right pages.
- One real request arrives.

## Going back

Remove the domain from `future-of-stem-redesign-test` and add it to `web` again. That project stays as it is, so the old site comes straight back.
