import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { technicianNumbers } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";

export async function GET(request: NextRequest) {
  const categoryIdParam = request.nextUrl.searchParams.get("categoryId");
  if (categoryIdParam) {
    const categoryId = Number(categoryIdParam);
    const rows = await db
      .select()
      .from(technicianNumbers)
      .where(eq(technicianNumbers.categoryId, categoryId))
      .orderBy(asc(technicianNumbers.slotNumber));
    return NextResponse.json({ technicians: rows });
  }
  const rows = await db
    .select()
    .from(technicianNumbers)
    .orderBy(asc(technicianNumbers.categoryId), asc(technicianNumbers.slotNumber));
  return NextResponse.json({ technicians: rows });
}

const createSchema = z.object({
  categoryId: z.number().int(),
  technicianName: z.string().max(120).optional().default(""),
  phoneNumber: z.string().max(20).optional().default(""),
  active: z.boolean().optional().default(true),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid data" }, { status: 400 });
    }
    const existing = await db
      .select()
      .from(technicianNumbers)
      .where(eq(technicianNumbers.categoryId, parsed.data.categoryId));

    if (existing.length >= 10) {
      return NextResponse.json({ error: "Maximum of 10 technician slots reached for this category" }, { status: 400 });
    }

    const nextSlotNumber = existing.reduce((max, row) => Math.max(max, row.slotNumber), 0) + 1;

    const [row] = await db
      .insert(technicianNumbers)
      .values({ ...parsed.data, slotNumber: nextSlotNumber })
      .returning();
    return NextResponse.json({ technician: row }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create technician slot";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
