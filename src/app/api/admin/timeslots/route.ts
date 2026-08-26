import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { timeSlots } from "@/db/schema";
import { asc } from "drizzle-orm";
import { z } from "zod";

export async function GET() {
  const rows = await db.select().from(timeSlots).orderBy(asc(timeSlots.sortOrder));
  return NextResponse.json({ timeSlots: rows });
}

const createSchema = z.object({
  label: z.string().min(2).max(60),
  sortOrder: z.number().int().optional().default(0),
  active: z.boolean().optional().default(true),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid data" }, { status: 400 });
    }
    const [row] = await db.insert(timeSlots).values(parsed.data).returning();
    return NextResponse.json({ timeSlot: row }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create time slot";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
