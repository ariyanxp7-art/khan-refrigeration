import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { services } from "@/db/schema";
import { asc } from "drizzle-orm";
import { z } from "zod";

export async function GET() {
  const rows = await db.select().from(services).orderBy(asc(services.categoryId), asc(services.sortOrder));
  return NextResponse.json({ services: rows });
}

const createSchema = z.object({
  categoryId: z.number().int(),
  name: z.string().min(2).max(160),
  description: z.string().max(500).optional().default(""),
  price: z.union([z.string(), z.number()]).transform((v) => String(v)),
  priceType: z.enum(["fixed", "starting_from"]).optional().default("starting_from"),
  durationMinutes: z.number().int().min(5).max(600).optional().default(60),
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
    const [row] = await db.insert(services).values(parsed.data).returning();
    return NextResponse.json({ service: row }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create service";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
