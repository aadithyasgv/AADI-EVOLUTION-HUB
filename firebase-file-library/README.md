# AADI Firebase File Library

This removes Cloudflare and GitHub-token publishing. The existing AADI Owner password unlocks the existing Owner dashboard, and files are stored in the existing AADI Firebase project.

- Project: `aadi-assistant`
- Storage bucket: `aadi-assistant.firebasestorage.app`
- Owner login callable: `ownerLogin` in `asia-south1`
- File path: `shared-files/`
- User portal: public list/download only; no upload, edit or remove controls.
- Upload limit: 2 GB per file.

## One-time Owner authentication deployment

On the Windows PC, open PowerShell in this folder and run:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\DEPLOY_AADI_FIREBASE.ps1
```

The script installs/uses Firebase CLI through `npx`, opens Google sign-in, selects the existing `aadi-assistant` project, installs the function dependencies, prompts for the AADI Owner password in the terminal, stores it as the Firebase Secret Manager secret `AADI_OWNER_PASSWORD`, and deploys `ownerLogin`.

Use a fresh, unique AADI Owner password because the previous value was exposed in chat. Enter it only at the local Firebase CLI prompt—not in GitHub, source code, or ChatGPT.

The function creates or reuses the Firebase Auth user `aadi.intelligence@gmail.com`, grants that UID `owner: true` and `role: owner` custom claims, and returns a short-lived Firebase custom token only after the server verifies the password.

## One-time Storage rules merge

In Firebase Console open **Storage → Rules**. Keep the existing AADI rules. Ensure the ruleset is version 2, then paste the declarations in `storage.rules.snippet` **inside the existing** `match /b/{bucket}/o` block. Do not replace the whole rules file; preserve existing avatar and other AADI storage rules. Publish the merged rules.

The new `shared-files/` path allows public read/list for the User Portal. Only authenticated users with the server-issued Owner claim can create or replace files. Deletion is denied by the new rule.

## Project requirements

- Firebase Authentication enabled.
- Cloud Storage for Firebase initialized and the configured bucket exists.
- Cloud Functions deployment permissions for the Google account signing in through Firebase CLI.
- Cloud Functions deployment may require the Firebase Blaze plan. Check billing and budget alerts in Firebase/Google Cloud before deploying.

## Website behaviour

The public Firebase client configuration is the exact Web App configuration already saved for AADI's `aadi-assistant` project. No GitHub token, service-account JSON, or Admin credential is sent to the browser.

After the function is deployed and the Storage rules are merged:
1. Open the existing Owner Portal and enter the AADI Owner password.
2. In the existing Owner dashboard open **Release Operations → File Library** and upload the file.
3. In the existing User Portal open **Downloads & Updates**. Users can view and download the published files only.
