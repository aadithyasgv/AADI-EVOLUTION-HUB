# AADI Owner API

The backend companion for the existing AADI Evolution Hub. GitHub Pages continues to serve the existing dashboard; this Cloudflare Worker supplies owner sign-in and persistent APK release storage.

## What is connected by this API
- Signed, eight-hour owner session using an HttpOnly, Secure cookie
- Latest APK metadata and public APK download
- Authenticated APK upload, replacement and removal
- D1 metadata storage and private R2 APK object storage

The other Owner Portal modules (user directory, feature requests, notifications, GitHub controls, audit events and Evolution Lab) still require their own routes and are not represented as live by this first release.

## One-time deployment setup

1. Create a Cloudflare account API Token with **Workers Scripts: Edit**, **D1: Edit**, and **R2 Storage: Edit** permissions. The deployment workflow creates a `workers.dev` subdomain if the account does not already have one. Keep the token private.
2. In the GitHub repository, open **Settings → Secrets and variables → Actions** and add these repository secrets:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
   - `AADI_OWNER_PASSWORD` (choose a strong password; never commit it)
3. Push a change to `backend/owner-api/` (or run **Actions → Deploy AADI Owner API → Run workflow**). The workflow provisions D1 and R2, deploys the API, configures the website and republishes GitHub Pages.

The workflow provisions the D1 database, R2 bucket and `workers.dev` subdomain if needed, applies the database schema, generates a session-signing secret, deploys the Worker, writes its API URL into `public/src/config.js`, and republishes the existing GitHub Pages site.

## Free-tier upload limit

The dashboard limits APK uploads to 90 MB so the request remains below Cloudflare's 100 MB incoming request-body limit on Free plans. Larger APKs need a direct-to-R2 multipart upload flow instead of passing the file through the Worker.

## Local development

From this directory run `npm install` and `npm run dev . For local owner login and R2/D1, configure the Worker bindings and secrets with Wrangler first.
