const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const crypto = require("node:crypto");

if (!getApps().length) initializeApp();

const ownerPassword = defineSecret("AADI_OWNER_PASSWORD");
const githubToken = defineSecret("AADI_GITHUB_TOKEN");
const OWNER_EMAIL = "aadi.intelligence@gmail.com";
const REGION = "asia-south1";
const REPO_OWNER = "aadithyasgv";
const REPO_NAME = "AADI-EVOLUTION-HUB";
const RELEASE_FILE = "public/release.json";

const failures = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 8;

function rateKey(request) {
  const ip = String(request.rawRequest?.ip || "unknown");
  return crypto.createHash("sha256").update(ip).digest("hex");
}
function assertRateLimit(key, now) {
  const current = failures.get(key);
  if (!current || current.until <= now) {
    failures.set(key, { count: 0, until: now + WINDOW_MS });
    return;
  }
  if (current.count >= MAX_FAILURES) {
    throw new HttpsError("resource-exhausted", "Too many owner sign-in attempts. Try again in 15 minutes.");
  }
}
function recordFailure(key, now) {
  const current = failures.get(key);
  if (!current || current.until <= now) failures.set(key, { count: 1, until: now + WINDOW_MS });
  else { current.count += 1; failures.set(key, current); }
}
function requireOwner(request) {
  if (!request.auth || (request.auth.token.owner !== true && request.auth.token.role !== "owner")) {
    throw new HttpsError("permission-denied", "Only the authenticated AADI Owner can update the release link.");
  }
}
function validReleaseUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "github.com"
      && /^\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/releases\/(tag|download)\//.test(url.pathname);
  } catch (_) { return false; }
}

exports.ownerLogin = onCall({
  region: REGION, maxInstances: 2, memory: "256MiB", timeoutSeconds: 15,
  secrets: [ownerPassword], cors: ["https://aadithyasgv.github.io"]
}, async (request) => {
  const now = Date.now();
  const key = rateKey(request);
  assertRateLimit(key, now);
  const submitted = typeof request.data?.password === "string" ? request.data.password : "";
  const expected = ownerPassword.value();
  if (typeof expected !== "string" || expected.length === 0) {
    console.error("AADI_OWNER_PASSWORD secret is missing or empty for ownerLogin.");
    throw new HttpsError("failed-precondition", "AADI Owner sign-in is not configured on the server.");
  }
  const submittedBytes = Buffer.from(submitted, "utf8");
  const expectedBytes = Buffer.from(expected, "utf8");
  const valid = submittedBytes.length > 0 && submittedBytes.length === expectedBytes.length
    && crypto.timingSafeEqual(submittedBytes, expectedBytes);
  if (!valid) {
    recordFailure(key, now);
    throw new HttpsError("unauthenticated", "Incorrect AADI Owner password.");
  }
  failures.delete(key);
  const auth = getAuth();
  let owner;
  try { owner = await auth.getUserByEmail(OWNER_EMAIL); }
  catch (error) {
    if (error?.code !== "auth/user-not-found") throw error;
    owner = await auth.createUser({ email: OWNER_EMAIL, emailVerified: true, displayName: "AADI Owner", disabled: false });
  }
  if (owner.disabled) throw new HttpsError("permission-denied", "The AADI Owner account is disabled.");
  const claims = Object.assign({}, owner.customClaims || {}, { owner: true, role: "owner" });
  await auth.setCustomUserClaims(owner.uid, claims);
  return { customToken: await auth.createCustomToken(owner.uid, claims), expiresIn: 3600 };
});

exports.updateReleaseLink = onCall({
  region: REGION, maxInstances: 2, memory: "256MiB", timeoutSeconds: 30,
  secrets: [githubToken], cors: ["https://aadithyasgv.github.io"]
}, async (request) => {
  requireOwner(request);
  const url = typeof request.data?.url === "string" ? request.data.url.trim() : "";
  if (!validReleaseUrl(url)) throw new HttpsError("invalid-argument", "Enter a valid GitHub Releases URL.");
  const token = githubToken.value();
  if (!token) throw new HttpsError("failed-precondition", "GitHub publishing is not configured on the server yet.");
  const api = "https://api.github.com/repos/" + REPO_OWNER + "/" + REPO_NAME + "/contents/" + RELEASE_FILE;
  const headers = {
    "Accept": "application/vnd.github+json",
    "Authorization": "Bearer " + token,
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
    "User-Agent": "AADI-Evolution-Hub"
  };
  let sha;
  const current = await fetch(api, { headers });
  if (current.ok) {
    const file = await current.json();
    sha = file.sha;
  } else if (current.status !== 404) {
    throw new HttpsError("internal", "GitHub could not read the release manifest.");
  }
  const content = Buffer.from(JSON.stringify({
    title: "AADI — Latest Release",
    url,
    updatedAt: new Date().toISOString()
  }, null, 2) + "\n").toString("base64");
  const write = await fetch(api, {
    method: "PUT",
    headers,
    body: JSON.stringify({
      message: "Update AADI public release link",
      content,
      ...(sha ? { sha } : {})
    })
  });
  if (!write.ok) {
    const detail = await write.text();
    console.error("GitHub release manifest update failed:", write.status, detail.slice(0, 500));
    throw new HttpsError("internal", "GitHub rejected the release-link update. Check the server GitHub token permissions.");
  }
  return { success: true, url };
});
