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


## AADI Autonomous Creation Engine

The existing User Portal Creator Studio now opens a prompt-led creation workspace. Users describe the result they want, optionally attach text/code or image references, then refine the deliverable conversationally. The browser does not expose the AI provider key.

The AI service is the Firebase callable function aadiCreate in functions/index.js. It uses an HTTPS OpenAI-compatible Chat Completions endpoint and stores stable style preferences in the aadiProfiles/{userId} Firestore document when Firestore is available. A local browser copy is used as a fallback. The function accepts the user's current request, a bounded conversation history, extracted text references and image references. It returns structured deliverables as Markdown, text, code, JSON, HTML or SVG.

### One-time setup

1. In Firebase Console → Authentication → Sign-in method, enable **Anonymous** sign-in. AADI uses this to assign a private Firebase user ID to each browser profile.
2. In Firebase Console → Firestore Database, create a **Native mode** database in asia-south1 for server-side style memory. Without Firestore, AADI can still generate output but style memory falls back to that browser.
3. Choose an AI provider that offers an HTTPS OpenAI-compatible Chat Completions endpoint and a model your account can access. Free-tier availability and usage limits depend on the provider and account.
4. From PowerShell, run .\DEPLOY_AADI_AI.ps1 in this folder. Firebase CLI will securely prompt for the endpoint URL, model name and API key, store them in Secret Manager, and deploy only the aadiCreate function.

Example endpoint for a Gemini-compatible account:
https://generativelanguage.googleapis.com/v1beta/openai/chat/completions

Do not paste provider keys into website files, GitHub commits, or chat messages. The website sends prompts and attached references to the selected provider for generation. This first version reads text/code formats and common image formats; PDF and Office-document extraction is not connected yet. Generated code is shown as a deliverable and is never executed by the website. Export downloads the generated file; Print / PDF opens the browser print dialog.

### Architecture notes

- GitHub Pages continues hosting the existing AADI website and its two portals.
- The Creator Studio route is replaced in place by the prompt-led AADI creation hub; the existing home page and Orb Lab are retained.
- Firebase Authentication supplies the per-browser identity; the callable Cloud Function validates the identity and keeps provider credentials server-side.
- Firestore stores the stable style-memory summary under the authenticated user's UID. If Firestore has not been created, browser-local style memory is used and the UI reports that mode.
- The AI endpoint is provider-configurable through Firebase Secret Manager. The UI does not claim to perform external actions, deploy code or render finished MP4/media unless a corresponding execution service is connected.
