# AADI Owner API

Backend companion for the existing AADI Evolution Hub. GitHub Pages continues serving the current dashboard; this Cloudflare Worker supplies owner login and persistent APK release storage.

## Supported in this first backend release
- Signed eight-hour owner sessions using an HttpOnly, Secure cookie
- Latest APK release metadata and public APK download
- Authenticated APK upload and latest-release removal
- D1 release metadata and private R2 APK object storage

The user directory, analytics, feature requests, notifications, GitHub controls, audit trail and Evolution Lab still need their own backend routes. They are not live merely because this API is deployed.

## Required one-time credentials
Create a Cloudflare account API token with **Workers Scripts: Edit**, **D1: Edit**, and **R2 Storage: Edit** permissions. Then add these as repository Actions secrets in **Settings → Secrets and variables → Actions**:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `AADI_OWNER_PASSWORD` (choose a strong password; never commit it)

After the secrets exist, push a change under `backend/owner-api/src/` or manually run **Actions → Deploy AADI Owner API → Run workflow**. The workflow creates the D1 database, R2 bucket and `workers.dev` subdomain if needed; applies the schema; generates a signing secret; deploys the Worker; writes the API URL to `public/src/config.js`; then republishes the existing GitHub Pages site.

## APK upload size
Uploads are capped at 90 MB to remain below the Cloudflare Workers Free plan request-body limit. Larger APKs need direct-to-R2 multipart upload.

## Local development
From this directory run `npm install` and `npm run dev`. Configure local D1/R2 bindings and Worker secrets with Wrangler first.
