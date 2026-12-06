import fs from "node:fs/promises";
import path from "node:path";

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const apiToken = process.env.CLOUDFLARE_API_TOKEN;
if (!accountId || !apiToken) throw new Error("Add CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN as GitHub Actions secrets first.");

async function cfApi(method, endpoint, body) {
  const response = await fetch(`https://api.cloudflare.com/client/v4${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiToken}`,
      "content-type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    const messages = (payload.errors || []).map((item) => item.message).filter(Boolean).join("; ");
    throw new Error(`Cloudflare ${method} ${endpoint} failed (${response.status}). ${messages}`);
  }
  return payload.result;
}

const databaseName = "aadi-owner-db";
const bucketName = "aadi-apk-releases";
const accountPrefix = `/accounts/${accountId}`;

let databases = await cfApi("GET", `${accountPrefix}/d1/database`);
let database = (databases || []).find((item) => item.name === databaseName);
if (!database) {
  database = await cfApi("POST", `${accountPrefix}/d1/database`, { name: databaseName, primary_location_hint: "apac" });
}
if (!database?.uuid) throw new Error("Cloudflare did not return a D1 database ID.");

const bucketData = await cfApi("GET", `${accountPrefix}/r2/buckets`);
const buckets = bucketData?.buckets || bucketData || [];
if (!buckets.some((item) => item.name === bucketName)) {
  await cfApi("POST", `${accountPrefix}/r2/buckets`, { name: bucketName, locationHint: "apac" });
}

let subdomainData;
try {
  subdomainData = await cfApi("GET", `${accountPrefix}/workers/subdomain`);
} catch (error) {
  // A fresh account may not have a workers.dev subdomain yet. Create one automatically.
  subdomainData = null;
}
let subdomain = subdomainData?.subdomain;
if (!subdomain) {
  const created = await cfApi("PUT", `${accountPrefix}/workers/subdomain`, { subdomain: "aadi-evolution-hub" });
  subdomain = created?.subdomain;
}
if (!subdomain) throw new Error("Cloudflare did not return the workers.dev subdomain. Check token permission: Workers Scripts: Edit.");

const toml = `name = "aadi-owner-api"\nmain = "src/index.js"\ncompatibility_date = "2026-12-01"\nworkers_dev = true\naccount_id = "${accountId}"\n\n[vars]\nENVIRONMENT = "production"\nALLOWED_ORIGIN = "https://aadithyasgv.github.io"\n\n[[d1_databases]]\nbinding = "DB"\ndatabase_name = "${databaseName}"\ndatabase_id = "${database.uuid}"\n\n[[r2_buckets]]\nbinding = "RELEASES"\nbucket_name = "${bucketName}"\n`;
await fs.writeFile(path.resolve("wrangler.toml"), toml, "utf8");

const configPath = path.resolve("../../public/src/config.js");
let config = await fs.readFile(configPath, "utf8");
const apiBaseUrl = `https://aadi-owner-api.${subdomain}.workers.dev`;
if (/apiBaseUrl:\s*['"][^'"]*['"]/.test(config)) {
  config = config.replace(/apiBaseUrl:\s*['"][^'"]*['"]/, `apiBaseUrl: '${apiBaseUrl}'`);
} else {
  throw new Error("Could not find apiBaseUrl in public/src/config.js.");
}
await fs.writeFile(configPath, config, "utf8");

console.log(`AADI_API_BASE_URL=${apiBaseUrl}`);
