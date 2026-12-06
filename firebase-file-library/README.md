# AADI Firebase File Library

This replaces GitHub-token file publishing with the existing AADI Firebase project.

- Project: `aadi-assistant`
- Storage bucket: `aadi-assistant.firebasestorage.app`
- Region for Owner login callable: `asia-south1`
- Owner login: the AADI Owner password, checked in a Firebase callable function using Secret Manager.
- Owner upload: Firebase Storage under `shared-files/`.
- User portal: public list/download only. No edit or remove controls.
- File limit in the website: 2 GB per file.

## One-time Firebase setup

Run these commands from this folder in PowerShell after signing in to the Firebase project:

```powershell
npm install -g firebase-tools
firebase login
firebase use aadi-assistant
cd functions
npm install
cd ..
firebase functions:secrets:set AADI_OWNER_PASSWORD
firebase deploy --only functions:ownerLogin
```

When prompted, enter the AADI Owner password in the local terminal prompt. Do not put it in GitHub, source files, or ChatGPT. Because the previous password was pasted into a chat, set a fresh password here rather than reusing an exposed one.

The function reuses the Firebase Auth user `aadi.intelligence@gmail.com` if it exists; otherwise it creates that owner identity. It grants that UID the `owner: true` and `role: owner` custom claims and returns a short-lived Firebase custom token only after the password check succeeds.

## Merge Storage rules safely

Open Firebase Console → Storage → Rules. Merge the block from `storage.rules.snippet` into the existing ruleset, preserving any existing `user-avatars/` or other AADI rules. Publish the merged rules.

The shared-files rule allows public read/list so the public User Portal can display and download the published files. Only a Firebase-authenticated user with a server-issued owner claim can create, update, or delete objects in this folder. Do not replace the full Storage ruleset blindly.

## Required existing project services

- Firebase Authentication must be enabled.
- Cloud Storage for Firebase must be initialized and the bucket must exist.
- Cloud Functions deployment may require the Firebase Blaze billing plan. Review the Firebase plan and budget alerts before deployment.
- The AADI Owner password is stored only as the Functions secret `AADI_OWNER_PASSWORD`.

## Browser client

The GitHub Pages site uses the Android project's public Firebase API key, project ID and bucket name for the Firebase REST APIs. No GitHub token, service-account key, or Firebase Admin credential is sent to the browser. The Owner password is sent only to the callable function over HTTPS; upload requests use the short-lived Firebase ID token returned by Firebase Authentication.

After deploying the function and publishing the merged Storage rules, open the Owner Portal, enter the AADI Owner password, then use Owner → Release Operations → File Library. The User Portal → Downloads & Updates page lists published files with download links only.
