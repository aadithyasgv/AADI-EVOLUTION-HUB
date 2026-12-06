const MAX_APK_BYTES = 90 * 1024 * 1024;

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({ "content-type": "application/json; charset=utf-8" }, headers || {}),
  });
}

function corsHeaders(origin, env) {
  const allowed = String(env.ALLOWED_ORIGIN || "").split(",").map(function (v) { return v.trim(); }).filter(Boolean);
  const headers = { "vary": "Origin" };
  if (allowed.includes(origin)) {
    headers["access-control-allow-origin"] = origin;
    headers["access-control-allow-credentials"] = "true";
    headers["access-control-allow-methods"] = "GET,POST,DELETE,OPTIONS";
    headers["access-control-allow-headers"] = "content-type,x-aadi-request";
  }
  return headers;
}

function b64url(bytes) {
  return btoa(String.fromCharCode.apply(null, Array.from(new Uint8Array(bytes))))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeB64url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  return Uint8Array.from(atob(padded), function (c) { return c.charCodeAt(0); });
}

async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return b64url(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}

async function makeToken(secret) {
  const payload = {
    sub: "owner",
    exp: Date.now() + 8 * 60 * 60 * 1000,
    nonce: crypto.randomUUID()
  };
  const body = b64url(new TextEncoder().encode(JSON.stringify(payload)));
  return body + "." + await sign(body, secret);
}

async function tokenValid(token, secret) {
  if (!token || !secret) return false;
  const separator = token.lastIndexOf(".");
  if (separator < 1) return false;
  const body = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if ((await sign(body, secret)) !== signature) return false;
  try {
    const payload = JSON.parse(new TextDecoder().decode(decodeB64url(body)));
    return payload.sub === "owner" && Number(payload.exp) > Date.now();
  } catch (_) {
    return false;
  }
}

function sessionCookie(token, maxAge) {
  return "aadi_owner=" + token + "; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=" + maxAge;
}

function releaseDto(row) {
  return {
    id: row.id,
    versionName: row.version_name,
    versionCode: row.version_code,
    channel: row.channel,
    releaseNotes: row.release_notes || "",
    packageId: row.package_id || "com.aadi.assistant",
    sizeBytes: row.size_bytes,
    uploadedAt: row.uploaded_at,
    sha256: row.sha256 || "",
    downloadUrl: "/api/releases/latest/download"
  };
}

async function latestRelease(env) {
  return env.DB.prepare("SELECT * FROM releases ORDER BY uploaded_at DESC LIMIT 1").first();
}

function error(message, status, headers) {
  return json({ message: message, error: message }, status, headers);
}

async function clientFingerprint(request) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
  return Array.from(new Uint8Array(digest)).map(function (byte) {
    return byte.toString(16).padStart(2, "0");
  }).join("");
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin, env);
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") return new Response(null, { headers: headers });

    try {
      if (path === "/api/health" && request.method === "GET") {
        return json({
          ok: true,
          service: "AADI Owner API",
          database: !!env.DB,
          apkStorage: !!env.RELEASES
        }, 200, headers);
      }

      if (path.startsWith("/api/owner/") && request.method !== "GET") {
        const allowed = String(env.ALLOWED_ORIGIN || "").split(",").map(function (v) { return v.trim(); }).filter(Boolean);
        if (!allowed.includes(origin)) return error("This request origin is not allowed.", 403, headers);
      }

      if (path === "/api/owner/login" && request.method === "POST") {
        if (!env.OWNER_PASSWORD || !env.SESSION_SECRET || !env.DB) {
          return error("Owner API secrets or database are not configured.", 503, Object.assign({}, headers, {
            "cache-control": "no-store"
          }));
        }
        const contentLength = Number(request.headers.get("content-length") || "0");
        if (Number.isFinite(contentLength) && contentLength > 8192) {
          return error("Login request is too large.", 413, Object.assign({}, headers, {
            "cache-control": "no-store"
          }));
        }

        const now = Date.now();
        const fingerprint = await clientFingerprint(request);
        const windowStart = now - 15 * 60 * 1000;
        await env.DB.prepare("DELETE FROM owner_login_attempts WHERE attempted_at < ?")
          .bind(windowStart).run();
        const attempts = await env.DB.prepare(
          "SELECT COUNT(*) AS total FROM owner_login_attempts WHERE ip_hash = ? AND attempted_at >= ?"
        ).bind(fingerprint, windowStart).first();

        if (Number(attempts && attempts.total || 0) >= 8) {
          return error("Too many failed sign-in attempts. Try again in 15 minutes.", 429, Object.assign({}, headers, {
            "retry-after": "900",
            "cache-control": "no-store"
          }));
        }

        const body = await request.json().catch(function () { return {}; });
        if (typeof body.password !== "string" || body.password !== env.OWNER_PASSWORD) {
          await env.DB.prepare(
            "INSERT INTO owner_login_attempts (ip_hash, attempted_at) VALUES (?, ?)"
          ).bind(fingerprint, now).run();
          return error("Invalid owner password.", 401, Object.assign({}, headers, {
            "cache-control": "no-store"
          }));
        }

        await env.DB.prepare("DELETE FROM owner_login_attempts WHERE ip_hash = ?")
          .bind(fingerprint).run();
        const token = await makeToken(env.SESSION_SECRET);
        return json({ ok: true, owner: { id: "owner", role: "owner" } }, 200, Object.assign({}, headers, {
          "set-cookie": sessionCookie(token, 8 * 60 * 60),
          "cache-control": "no-store"
        }));
      }

      if (path === "/api/owner/logout" && request.method === "POST") {
        return json({ ok: true }, 200, Object.assign({}, headers, {
          "set-cookie": sessionCookie("", 0)
        }));
      }

      if (path.startsWith("/api/owner/")) {
        const cookie = (request.headers.get("Cookie") || "")
          .split(";")
          .map(function (part) { return part.trim(); })
          .find(function (part) { return part.startsWith("aadi_owner="); });
        const token = cookie ? cookie.slice("aadi_owner=".length) : "";
        if (!(await tokenValid(token, env.SESSION_SECRET || ""))) {
          return error("Owner authentication required. Sign in again.", 401, headers);
        }
      }

      if (path === "/api/owner/me" && request.method === "GET") {
        return json({ ok: true, owner: { id: "owner", role: "owner" } }, 200, headers);
      }

      if (path === "/api/releases/latest" && request.method === "GET") {
        const row = await latestRelease(env);
        return json({ release: row ? releaseDto(row) : null }, 200, Object.assign({}, headers, {
          "cache-control": "no-store"
        }));
      }

      if (path === "/api/releases/latest/download" && request.method === "GET") {
        const row = await latestRelease(env);
        if (!row) return error("No APK has been published yet.", 404, headers);
        const object = await env.RELEASES.get(row.object_key);
        if (!object) return error("The APK file is missing from storage.", 404, headers);
        const safeName = String(row.file_name || "AADI.apk")
          .replace(/[\u0000-\u001f\u007f"\\]/g, "_").slice(0, 150);
        return new Response(object.body, {
          headers: Object.assign({}, headers, {
            "content-type": "application/vnd.android.package-archive",
            "content-disposition": "attachment; filename=\"" + safeName + "\"",
            "cache-control": "public, max-age=300"
          })
        });
      }

      if (path === "/api/owner/releases" && request.method === "POST") {
        const form = await request.formData();
        const file = form.get("apk");
        if (!file || typeof file === "string") return error("Choose an APK file.", 400, headers);
        if (!String(file.name || "").toLowerCase().endsWith(".apk")) {
          return error("Only .apk files can be published.", 400, headers);
        }
        if (file.size <= 0 || file.size > MAX_APK_BYTES) {
          return error("APK must be 90 MB or smaller on this free hosting setup.", 413, headers);
        }

        const versionName = String(form.get("versionName") || "").trim();
        const versionCode = Number(form.get("versionCode"));
        const channel = String(form.get("channel") || "stable").toLowerCase();
        const releaseNotes = String(form.get("releaseNotes") || "").slice(0, 5000);
        if (!versionName || !Number.isSafeInteger(versionCode) || versionCode < 1) {
          return error("Enter a valid version name and positive version code.", 400, headers);
        }

        const existing = await latestRelease(env);
        if (existing && versionCode <= Number(existing.version_code)) {
          return error("Version code must be higher than the current " + existing.version_code + ".", 409, headers);
        }

        const fileBuffer = await file.arrayBuffer();
        const digest = await crypto.subtle.digest("SHA-256", fileBuffer);
        const sha256 = Array.from(new Uint8Array(digest)).map(function (byte) {
          return byte.toString(16).padStart(2, "0");
        }).join("");
        const id = crypto.randomUUID();
        const objectKey = id + ".apk";
        await env.RELEASES.put(objectKey, fileBuffer, {
          httpMetadata: { contentType: "application/vnd.android.package-archive" }
        });
        const uploadedAt = new Date().toISOString();

        try {
          await env.DB.prepare(
            "INSERT INTO releases (id, version_name, version_code, channel, release_notes, package_id, file_name, size_bytes, sha256, object_key, uploaded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
          ).bind(
            id, versionName, versionCode, channel, releaseNotes, "com.aadi.assistant",
            file.name, file.size, sha256, objectKey, uploadedAt
          ).run();
        } catch (databaseError) {
          await env.RELEASES.delete(objectKey).catch(function () {});
          throw databaseError;
        }

        const row = {
          id: id,
          version_name: versionName,
          version_code: versionCode,
          channel: channel,
          release_notes: releaseNotes,
          package_id: "com.aadi.assistant",
          file_name: file.name,
          size_bytes: file.size,
          sha256: sha256,
          object_key: objectKey,
          uploaded_at: uploadedAt
        };
        return json({ ok: true, release: releaseDto(row) }, 201, headers);
      }

      if (path === "/api/owner/releases/latest" && request.method === "DELETE") {
        const row = await latestRelease(env);
        if (row) {
          await env.RELEASES.delete(row.object_key);
          await env.DB.prepare("DELETE FROM releases WHERE id = ?").bind(row.id).run();
        }
        return json({ ok: true }, 200, headers);
      }

      return error("Not found.", 404, headers);
    } catch (cause) {
      const message = env.ENVIRONMENT === "development" ? String(cause) : "AADI Owner API encountered an internal error.";
      return error(message, 500, headers);
    }
  }
};