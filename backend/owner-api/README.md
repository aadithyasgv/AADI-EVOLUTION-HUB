# AADI Owner API

This is the server-side companion for the existing GitHub Pages dashboard. It is intentionally separate from the static website: Pages serves the UI; this Worker handles owner sessions and APK release storage.

## Routes
- `GET /api/health` — service health
- `POST /api/owner/login` — password login; sets an HttpOnly signed session cookie
- `POST /api/owner/logout` — clears the session
- `GET /api/owner/me` — verifies the owner session
- `GET /api/owner/releases/latest` — latest release metadata
- `POST /api/owner/releases` — authenticated APK upload (200 MB limit)
- `DELETE /api/owner/releases/latest` — authenticated latest release removal
- `GET /api/releases/:id` — APK download

## Deploy (Cloudflare)
1. Install Node.js and run `npm install` in this folder.
2. Authenticate with `npx wrangler login`.
3. Create resources: `npm run db:create`, `npm run bucket:create`.
4. Put the returned D1 database ID into `wrangler.toml`.
5. Run `npm run db:migrate`.
6. Set secrets: `npx wrangler secret put OWNER_PASSWORD` and `npx wrangler secret put SESSION_SECRET` (use a long random secret, never commit it).
7. Run `npm run deploy`.
8. Set the resulting Worker URL as `apiBaseUrl` in `public/src/config.js`, then commit and deploy Pages.

## Important
The source code being in GitHub does not itself deploy the Worker or create Cloudflare resources. Live owner login and APK storage become active only after the steps above and after the dashboard API URL is configured. Do not put passwords, tokens, or secret values in this repository. This first API iteration covers authentication and APK releases; other Owner Portal modules still need their corresponding persistent API routes.