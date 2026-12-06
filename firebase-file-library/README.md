# AADI GitHub Release Link Publishing

AADI website files are hosted on GitHub Pages and the downloadable APK/build files are hosted by GitHub Releases. The website does not upload, store, or delete binaries.

## Website behaviour

- One AADI Evolution Hub website with User and Owner portals.
- Owner portal remains protected by the existing AADI Owner password.
- User Portal → Downloads & Updates reads the current URL from `public/release.json` and shows a download button.
- Owner Portal → Download Link Manager lets the authenticated Owner replace that URL.
- Saving updates `public/release.json` in this GitHub repository, so all visitors see the same published link.
- Firebase Storage and Cloudflare are not used for downloads.

## One-time server setup

The existing Firebase Cloud Function is retained only for Owner password verification and as a server-side GitHub publishing bridge. The GitHub token and Owner password are stored in Firebase Secret Manager and never sent to the browser.

Requirements:
- Node.js 22
- Permission to deploy Cloud Functions in Firebase project `aadi-assistant`
- A GitHub fine-grained personal access token restricted to repository `aadithyasgv/AADI-EVOLUTION-HUB`, with **Contents: Read and write** permission only

On Windows, open PowerShell in this folder and run:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\DEPLOY_AADI_FIREBASE.ps1
```

The script signs in to Firebase, prompts securely for the AADI Owner password and GitHub token, stores both as Firebase Secret Manager secrets (`AADI_OWNER_PASSWORD` and `AADI_GITHUB_TOKEN`), and deploys the two callable functions.

Do not paste either secret into the website, a source file, GitHub repository contents, or ChatGPT. The GitHub token is used only by the server to update `public/release.json`.

## Updating the app download

1. Upload the APK/build asset to a GitHub Release in the AADI app repository.
2. Copy the GitHub release page URL.
3. Open the AADI Evolution Hub Owner Portal and sign in with the AADI Owner password.
4. Open **Download Link Manager**, paste the URL, and choose **Save / Update Link**.
5. The User Portal Downloads page displays the new release link for all visitors.

The initial published URL is:
https://github.com/aadithyasgv/AADI-1.0/releases/tag/v1.0.0

No Firebase Storage bucket or Storage rules are required for this download workflow.
