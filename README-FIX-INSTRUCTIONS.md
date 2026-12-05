# Fix the blank AADI GitHub Pages screen

## Why the old page only showed the repository heading

The website is under `public/`, but the Pages deployment was serving the repository root. The root has a `README.md` rather than the website's `index.html`, so Pages rendered the README instead of the AADI dashboard.

## Apply this patch

1. In the GitHub repository, upload `.github/workflows/deploy-pages.yml` to the repository root, preserving the `.github/workflows/` folders.
2. Overwrite `public/index.html` with the copy in this patch. This changes the root page's asset links to relative paths so CSS and JavaScript resolve under a project URL such as `/AADI-EVOLATION-HUB/`.
3. Commit both changes to the repository's default branch (`main` or `master`).
4. Open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
5. Open the **Actions** tab and confirm **Deploy AADI Evolution Hub to GitHub Pages** completes successfully. Then use **Settings → Pages → Visit site** or reload the Pages URL.

The workflow publishes the full `public/` folder, including `src/`, `assets/`, `app/` and `owner/`.

## Important: this fixes the blank frontend, not the live APK server

GitHub Pages only hosts static files. It cannot run `server/server.cjs`, owner password sessions, APK uploads, APK removal, or persistent release storage. Therefore this patch makes the actual dashboard interface appear, but Owner → APK Manager and the live AADI App download API still require the Node.js backend deployed on a host with persistent storage and HTTPS. The complete production site should ultimately be served by that Node.js service (or use a separately designed static-release + backend integration).

Do not upload `.env`, owner credentials, private signing keys, or `data/` to GitHub.
