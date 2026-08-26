import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories, services } from "@/db/schema";
import { asc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const cats = await db
    .select()
    .from(categories)
    .where(eq(categories.active, true))
    .orderBy(asc(categories.sortOrder));

  const allServices = await db
    .select()
    .from(services)
    .where(eq(services.active, true))
    .orderBy(asc(services.sortOrder));

  const result = cats.map((cat) => ({
    ...cat,
    services: allServices.filter((s) => s.categoryId === cat.id),
  }));

  return NextResponse.json({ categories: result });
}
