# Future of STEM website

The application is in `apps/web` and uses Node.js 24. Install locked dependencies with `npm ci`, then run `npm run dev` from that directory.

Run `npm run release:test` in `apps/web` for lint, types, unit tests, browser tests, and production checks. Browser verification uses configured test browsers. Configure deployment secrets in the hosting project rather than placing them in source.

This repository is the successor to the original Future of STEM website repository. Production deployment uses the existing domain and hosting project.
