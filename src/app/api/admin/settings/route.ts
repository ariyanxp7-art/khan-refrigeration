import { NextRequest, NextResponse } from "next/server";
import { getAllSettings, setSetting } from "@/lib/settings";
import { z } from "zod";

export async function GET() {
  const all = await getAllSettings();
  return NextResponse.json({ settings: all });
}

const updateSchema = z.record(z.string(), z.string());

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
    }
    for (const [key, value] of Object.entries(parsed.data)) {
      await setSetting(key, value);
    }
    const all = await getAllSettings();
    return NextResponse.json({ settings: all });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
