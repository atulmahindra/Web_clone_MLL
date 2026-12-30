import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { put } from "@vercel/blob";
import { blobEnabled, assertWritable } from "../../../../lib/content";

const MB = 1024 * 1024;
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp", "image/svg+xml"];
const PDF = "application/pdf";

export async function POST(request) {
  const form = await request.formData();
  const file = form.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }
  const pdf = file.type === PDF;
  if (!pdf && !IMAGE_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Only image files or PDF documents are allowed" }, { status: 400 });
  }
  // Vercel rejects request bodies over 4.5 MB before they reach this route, so there every file
  // stays under 4 MB; a self-hosted site takes PDFs up to 50 MB.
  const maxMb = pdf && !blobEnabled() ? 50 : 4;
  if (file.size > maxMb * MB) {
    return NextResponse.json({ error: `File is larger than ${maxMb} MB` }, { status: 400 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  if (pdf && bytes.subarray(0, 5).toString("latin1") !== "%PDF-") {
    return NextResponse.json({ error: "This file is not a valid PDF" }, { status: 400 });
  }
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, "-");
  const name = `${Date.now()}-${safe}`;
  try {
    assertWritable();
    if (blobEnabled()) {
      // On Vercel the deployed files are read-only: store the file in Vercel Blob and use its URL.
      const blob = await put(`uploads/${name}`, bytes, { access: "public", addRandomSuffix: true, contentType: file.type });
      return NextResponse.json({ src: blob.url });
    }
    const dir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), bytes);
    return NextResponse.json({ src: `/uploads/${name}` });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
