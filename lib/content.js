import { promises as fs } from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "content", "site.json");

export async function readContent() {
  return JSON.parse(await fs.readFile(FILE, "utf8"));
}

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
  await fs.writeFile(FILE, JSON.stringify(data, null, 2) + "\n", "utf8");
}
