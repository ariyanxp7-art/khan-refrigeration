import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { timeSlots } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const updateSchema = z.object({
  label: z.string().min(2).max(60).optional(),
  sortOrder: z.number().int().optional(),
  active: z.boolean().optional(),
});

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const slotId = Number(id);
  if (!Number.isFinite(slotId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid data" }, { status: 400 });
    }
    const [row] = await db.update(timeSlots).set(parsed.data).where(eq(timeSlots.id, slotId)).returning();
    if (!row) return NextResponse.json({ error: "Time slot not found" }, { status: 404 });
    return NextResponse.json({ timeSlot: row });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update time slot";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const slotId = Number(id);
  if (!Number.isFinite(slotId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  await db.delete(timeSlots).where(eq(timeSlots.id, slotId));
  return NextResponse.json({ ok: true });
}
