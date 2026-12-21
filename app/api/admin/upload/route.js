import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { put } from "@vercel/blob";
import { blobEnabled, assertWritable } from "../../../../lib/content";

// Vercel rejects request bodies over 4.5 MB before they reach this route.
const MAX_BYTES = 4 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp", "image/svg+xml"];

export async function POST(request) {
  const form = await request.formData();
  const file = form.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }
  if (!TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File is larger than 4 MB" }, { status: 400 });
  }
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, "-");
  const name = `${Date.now()}-${safe}`;
  try {
    assertWritable();
    if (blobEnabled()) {
      // On Vercel the deployed files are read-only: store the image in Vercel Blob and use its URL.
      const blob = await put(`uploads/${name}`, file, { access: "public", addRandomSuffix: true, contentType: file.type });
      return NextResponse.json({ src: blob.url });
    }
    const dir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ src: `/uploads/${name}` });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
