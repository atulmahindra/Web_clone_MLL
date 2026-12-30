import { promises as fs } from "fs";
import path from "path";
import { cache } from "react";
import { unstable_cache, revalidateTag } from "next/cache";
import { put, list, del } from "@vercel/blob";
import { apiEnabled, apiFetch, apiError } from "./api";

// Where the site content lives:
// - With API_URL set: MLL_WEB_API (see lib/api.js). Admin saves go to the API, not through writeContent.
// - Locally (npm run dev) and anywhere without Blob: content/site.json, read and written on disk.
// - On Vercel production the deployed file system is read-only, so each admin save is written to
//   Vercel Blob as a new file, content/site-<time>-<random>.json. Files are never overwritten, so
//   the Blob CDN can't serve an old copy. Until the first save, the bundled content/site.json is used.
//   Once a save exists, editing content/site.json in the repo no longer changes the live site.
const FILE = path.join(process.cwd(), "content", "site.json");
const PREFIX = "content/site-";
const TAG = "site-content";
const KEEP = 20; // saved versions kept in Blob; older ones are deleted

export function blobEnabled() {
  return process.env.VERCEL_ENV === "production" && Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

// A clear message instead of "EROFS: read-only file system" when Blob isn't set up.
export function assertWritable() {
  if (process.env.VERCEL && !blobEnabled()) {
    throw new Error(
      process.env.VERCEL_ENV === "production"
        ? "Saving on Vercel needs a Blob store connected to this project (Vercel → Storage), then a redeploy."
        : "Saving is only available on the production site."
    );
  }
}

async function readFile() {
  return JSON.parse(await fs.readFile(FILE, "utf8"));
}

const savedAt = (pathname) => Number(pathname.slice(PREFIX.length).split(/[-.]/)[0]) || 0;

async function listVersions() {
  const blobs = [];
  let cursor;
  do {
    const page = await list({ prefix: PREFIX, cursor });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return blobs.sort((a, b) => savedAt(b.pathname) - savedAt(a.pathname));
}

// The URL of the current saved version (or null before the first save). Kept in Next's shared data
// cache and cleared on every save by revalidateTag, so page views don't call Blob: list() is an
// "advanced operation" (the Hobby plan allows 2,000 a month and locks Blob for 30 days past that).
// It runs once after each save, so it also deletes old versions to stay within the storage allowance.
const latestVersion = unstable_cache(
  async () => {
    const versions = await listVersions();
    if (versions.length > KEEP) await del(versions.slice(KEEP).map((b) => b.url)).catch(() => {});
    return versions[0] ? { url: versions[0].url, at: savedAt(versions[0].pathname) } : null;
  },
  ["site-content-latest"],
  { tags: [TAG] }
);

// The version this server instance last loaded, so a page view costs no Blob transfer.
let memory = { url: null, at: 0, data: null };

async function readFromBlob() {
  try {
    const latest = await latestVersion();
    if (!latest) return readFile();
    if (memory.url !== latest.url && latest.at >= memory.at) {
      const res = await fetch(latest.url, { cache: "no-store" });
      if (!res.ok) throw new Error(`Could not load the saved content (${res.status})`);
      memory = { url: latest.url, at: latest.at, data: await res.json() };
    }
    return memory.data;
  } catch (err) {
    // Blob briefly unreachable: keep serving what this instance already has. Never fall back to the
    // bundled file here, or the admin could load old content and save it over newer edits.
    if (memory.data) return memory.data;
    throw err;
  }
}

async function readFromApi() {
  const res = await apiFetch("/content");
  if (!res.ok) throw await apiError(res);
  return res.json();
}

// cache(): the layout, the page and its metadata all call this; load once per request.
// If the API is down, visitors get the bundled content/site.json rather than an error page.
export const readContent = cache(async () => {
  if (!apiEnabled()) return blobEnabled() ? readFromBlob() : readFile();
  try {
    return await readFromApi();
  } catch (err) {
    console.warn(`[content] ${err.message}; showing content/site.json instead`);
    return readFile();
  }
});

// For the admin panel, which saves everything it loaded: never the fallback copy, or a save would put
// the bundled file over the API's newer content.
export const readContentForEdit = cache(async () => (apiEnabled() ? readFromApi() : readContent()));

export async function writeContent(data) {
  if (!data || !Array.isArray(data.pages) || !Array.isArray(data.nav) || typeof data.footer !== "object") {
    throw new Error("Invalid content shape");
  }
  const slugs = data.pages.map((p) => p.slug);
  if (new Set(slugs).size !== slugs.length) throw new Error("Page URLs must be unique");
  for (const s of slugs) {
    if (s === "") continue; // the home page, served at "/"
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/.test(s)) {
      throw new Error(`Invalid URL "${s}": use lowercase letters, numbers and hyphens`);
    }
  }
  const json = JSON.stringify(data, null, 2) + "\n";
  assertWritable();
  if (blobEnabled()) {
    const at = Date.now();
    const blob = await put(`${PREFIX}${at}.json`, json, {
      access: "public",
      addRandomSuffix: true,
      contentType: "application/json",
    });
    memory = { url: blob.url, at, data };
    revalidateTag(TAG);
    return;
  }
  await fs.writeFile(FILE, json, "utf8");
}
