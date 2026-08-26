import { NextResponse } from "next/server";
import { db } from "@/db";
import { timeSlots } from "@/db/schema";
import { asc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(timeSlots).where(eq(timeSlots.active, true)).orderBy(asc(timeSlots.sortOrder));
  return NextResponse.json({ timeSlots: rows });
}
