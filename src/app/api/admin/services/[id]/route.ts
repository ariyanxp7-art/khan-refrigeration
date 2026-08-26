import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { services } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const updateSchema = z.object({
  categoryId: z.number().int().optional(),
  name: z.string().min(2).max(160).optional(),
  description: z.string().max(500).optional(),
  price: z
    .union([z.string(), z.number()])
    .transform((v) => String(v))
    .optional(),
  priceType: z.enum(["fixed", "starting_from"]).optional(),
  durationMinutes: z.number().int().min(5).max(600).optional(),
  sortOrder: z.number().int().optional(),
  active: z.boolean().optional(),
});

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const serviceId = Number(id);
  if (!Number.isFinite(serviceId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid data" }, { status: 400 });
    }
    const [row] = await db.update(services).set(parsed.data).where(eq(services.id, serviceId)).returning();
    if (!row) return NextResponse.json({ error: "Service not found" }, { status: 404 });
    return NextResponse.json({ service: row });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update service";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const serviceId = Number(id);
  if (!Number.isFinite(serviceId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  await db.delete(services).where(eq(services.id, serviceId));
  return NextResponse.json({ ok: true });
}
