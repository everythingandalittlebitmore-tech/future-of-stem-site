# Future of STEM | independent review copy | 3 December 2026

## Access

The ZIP root is a clean export of all tracked files from the separate website-release repository at c464ff25f39ec9180582eb3ca7b6f96b9305c286, plus REVIEW/. No GitHub, Vercel, email or personal computer access is needed for source review. Keep the files private. This is a working copy for analysis. Excluded are Git internals, dependencies, generated builds, private organizational records, credentials and unrelated workspace files. This history summarizes decisions. It is not a verbatim chat export. Do not assume access to live integrations.

Use a coding environment with ZIP extraction, Node 24, npm, network access for packages and a browser. Run in a disposable extracted copy. Before installation, compare SHA-256 bytes for the source files with REVIEW/MANIFEST.json (paths relative to archive root). On Windows extract to a short path. If the AI cannot open ZIPs, extract locally and give its workspace the whole folder. A private repository with read access to that copy also works. A public repository or a tunnel to Niels's computer is unnecessary.

From the extracted root:

    cd apps/web
    node --version
    npm ci
    npm run lint
    npm run typecheck
    npm test
    npm run build
    npm run start -- -H 127.0.0.1 -p 3026

Keep that process running while reviewing http://127.0.0.1:3026/ inside YOUR environment, or use its private preview port forwarding. Never use the user's local URL remotely. If needed install test browsers with npx playwright install chromium firefox webkit after npm ci. Use a separate shell in apps/web. Stop the manual server before rebuilding. The following focused production runner manages its own server:

    npm run e2e:prod -- e2e/launch-cleanup.spec.ts e2e/course-toolkit.spec.ts e2e/site-integrity.spec.ts --project=chromium --project=mobile --project=firefox

Run npm run release:test for the full sequence if possible. Inspect package.json, scripts, Playwright config and e2e fixtures first. Use isolated browser storage and synthetic examples. Leave email and OAuth credentials unset. Distinguish unavailable integrations from broken local UI. Record assertion counts, skips and exit status separately. Troubleshooting should stay inside the disposable copy.

## How the site evolved

1. The starting product already had a homepage, campus finder, Clemson hub, question flow, majors, resource library, semester planning, registration, downloads and campus requests. The objective was to add chapters without breaking these student paths. The old GitHub repository was to be preserved. The new snapshot contains the integrated app, not the old repository's entire commit history.
2. AI concept art and a standalone connected HTML mockup explored a new selector and reusable chapters. Niels retained the real homepage hero, navigation, founder and tool entry points. He rejected the enlarged cards and restored four compact photo cards below the hero, ordered Clemson, MCPHS, UMass Lowell, Boulder. Two columns on phones. Search and cards should agree. Early “Page in progress” cards are obsolete.
3. Clemson was integrated first. Keep the dark chapter navigation, peach/plum/lilac palette, Inter and Poppins, rounded alternating rows, working scroll cue and clear feedback. Current order is hero, What we do, Get involved, School presentations, Campus STEM resources with official links disclosed in place, Student projects, Meet the chapter and footer. The student/teacher choice moved early. Standalone official links had interrupted the story. Older layouts and mockup copy are historical.
4. Teachers start a conversation. Every request drafts an editable email to nielsr@clemson.edu asking for contact, school, grades, size, topics, dates with time zone and visitor requirements. No automatic scheduling. Student actions now open the specific club. An earlier generic TigerQuest search instruction, extra text by Start a chapter and the long form introduction were removed. The form heading is Chapter request.
5. The actual presentation opening slide replaced a borrowed image. The West-Oak anecdote was removed at Niels's request. Niels Restrepo is President, Caleb Milam Vice President and Drake Jones Treasurer. Preserve three equal cards, first two portraits and Drake's initials pending approval. Individual LinkedIn links belong inside cards only once confirmed. Distinguish national founders from campus roles. Fall 2026 figures proposed by Niels (15+ presentations, about 10 network schools, 200+ attendees) were withheld pending count definitions. Do not publish or infer those facts from mockups.
6. Three compact pages replaced pending cards. MCPHS Boston uses rose/burgundy and program/support links, UMass Lowell blue/navy and campus tools/questions, CU Boulder gold/charcoal and advising/careers. Each says Chapter in development. Keep pages useful without invented membership options, leaders or achievements. Tools in global navigation goes to Semester Setup. Browse all student tools keeps the library reachable. Campus resource links may intentionally open that library.
7. The independent source snapshot began at 5e376012906909a0c0745fa80d5a2a5f7f032f11. REVIEW/final-changes.patch documents the last three-file change already applied. Do not apply the patch again. The proposed new private repository and Vercel promotion are outside this audit. No hosting change is implied.

## Start tracing here

All paths below are under apps/web. Next.js App Router, React, TypeScript, Tailwind and local CSS. Trace src/app/page.tsx into src/components/public-site/public-home.tsx. Check site-header, site-footer, campus-cards, school-picker, chapter-directory and chapter-request-form there. Compare src/lib/public-site/content.ts, src/lib/site-routes.ts and src/lib/site-hierarchy.ts with the routes actually visible.

Inspect src/app/schools/*/page.tsx, chapter-page, compact-chapter, chapter-leadership, presentation-action, chapter-motion and chapter/campus CSS. Inspect src/app/tools, src/lib/semester-command-center, src/lib/semester, src/lib/grade-planner, src/lib/uploads, src/lib/server and app route handlers. Include tests, configuration, public assets, downloadable spreadsheets, and migration files in the inventory. Distinguish inherited capabilities from redesign changes.

REVIEW/current contains fresh full-page Chromium captures at 390×844 and 1280×900 after scrolling to load images. JSON keys and image filenames describe the REQUESTED route. Redirects and campus context can change the rendered page. JSON controls are [tag, accessible label or text, href]. They reflect the visible state only. These are browser simulations, not physical devices. REVIEW/reference contains dated design evidence, not the audit target. REVIEW/history contains earlier checks to read after independent inspection.
