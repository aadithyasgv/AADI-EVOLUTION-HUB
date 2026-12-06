const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const crypto = require("node:crypto");

if (!getApps().length) initializeApp();

const ownerPassword = defineSecret("AADI_OWNER_PASSWORD");
const OWNER_EMAIL = "aadi.intelligence@gmail.com";
const REGION = "asia-south1";

// Per-instance throttle. Keep maxInstances bounded; use App Check and a durable
// shared rate limiter before expanding this endpoint to higher traffic.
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
  if (!current || current.until <= now) {
    failures.set(key, { count: 1, until: now + WINDOW_MS });
  } else {
    current.count += 1;
    failures.set(key, current);
  }
}

exports.ownerLogin = onCall({
  region: REGION,
  maxInstances: 2,
  memory: "256MiB",
  timeoutSeconds: 15,
  secrets: [ownerPassword],
  cors: ["https://aadithyasgv.github.io"]
}, async (request) => {
  const now = Date.now();
  const key = rateKey(request);
  assertRateLimit(key, now);

  const submitted = typeof request.data?.password === "string" ? request.data.password : "";
  const expected = ownerPassword.value();
  const submittedBytes = Buffer.from(submitted, "utf8");
  const expectedBytes = Buffer.from(expected, "utf8");
  const valid = submittedBytes.length > 0
    && submittedBytes.length === expectedBytes.length
    && crypto.timingSafeEqual(submittedBytes, expectedBytes);

  if (!valid) {
    recordFailure(key, now);
    throw new HttpsError("unauthenticated", "Incorrect AADI Owner password.");
  }

  failures.delete(key);
  const auth = getAuth();
  let owner;
  try {
    owner = await auth.getUserByEmail(OWNER_EMAIL);
  } catch (error) {
    if (error?.code !== "auth/user-not-found") throw error;
    owner = await auth.createUser({
      email: OWNER_EMAIL,
      emailVerified: true,
      displayName: "AADI Owner",
      disabled: false
    });
  }
  if (owner.disabled) {
    throw new HttpsError("permission-denied", "The AADI Owner account is disabled.");
  }

  const claims = Object.assign({}, owner.customClaims || {}, { owner: true, role: "owner" });
  await auth.setCustomUserClaims(owner.uid, claims);
  const customToken = await auth.createCustomToken(owner.uid, claims);
  return { customToken: customToken, expiresIn: 3600 };
});
