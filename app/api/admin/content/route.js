import { NextResponse } from "next/server";
import { readContent, writeContent } from "../../../../lib/content";

export async function GET() {
  return NextResponse.json(await readContent());
}

export async function PUT(request) {
  try {
    const data = await request.json();
    await writeContent(data);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
