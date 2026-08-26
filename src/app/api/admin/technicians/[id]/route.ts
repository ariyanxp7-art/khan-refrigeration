import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { technicianNumbers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const updateSchema = z.object({
  technicianName: z.string().max(120).optional(),
  phoneNumber: z.string().max(20).optional(),
  active: z.boolean().optional(),
});

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const techId = Number(id);
  if (!Number.isFinite(techId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid data" }, { status: 400 });
    }
    const [row] = await db.update(technicianNumbers).set(parsed.data).where(eq(technicianNumbers.id, techId)).returning();
    if (!row) return NextResponse.json({ error: "Technician slot not found" }, { status: 404 });
    return NextResponse.json({ technician: row });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update technician slot";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const techId = Number(id);
  if (!Number.isFinite(techId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  await db.delete(technicianNumbers).where(eq(technicianNumbers.id, techId));
  return NextResponse.json({ ok: true });
}
