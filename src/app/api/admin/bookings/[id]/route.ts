import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, notificationLogs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

const updateSchema = z.object({
  status: z.enum(["pending", "confirmed", "in_progress", "completed", "cancelled"]),
});

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bookingId = Number(id);
  if (!Number.isFinite(bookingId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const logs = await db
    .select()
    .from(notificationLogs)
    .where(eq(notificationLogs.bookingId, bookingId))
    .orderBy(desc(notificationLogs.createdAt));
  return NextResponse.json({ logs });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bookingId = Number(id);
  if (!Number.isFinite(bookingId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    const [row] = await db.update(bookings).set({ status: parsed.data.status }).where(eq(bookings.id, bookingId)).returning();
    if (!row) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    return NextResponse.json({ booking: row });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update booking";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
