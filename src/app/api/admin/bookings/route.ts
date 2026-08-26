import { NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, categories, services, timeSlots } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET() {
  const rows = await db
    .select({
      id: bookings.id,
      customerName: bookings.customerName,
      phone: bookings.phone,
      address: bookings.address,
      landmark: bookings.landmark,
      preferredDate: bookings.preferredDate,
      notes: bookings.notes,
      status: bookings.status,
      adminNotified: bookings.adminNotified,
      technicianNumbersNotified: bookings.technicianNumbersNotified,
      createdAt: bookings.createdAt,
      categoryName: categories.name,
      categoryId: bookings.categoryId,
      serviceName: services.name,
      timeSlotLabel: timeSlots.label,
    })
    .from(bookings)
    .leftJoin(categories, eq(bookings.categoryId, categories.id))
    .leftJoin(services, eq(bookings.serviceId, services.id))
    .leftJoin(timeSlots, eq(bookings.timeSlotId, timeSlots.id))
    .orderBy(desc(bookings.createdAt));

  return NextResponse.json({ bookings: rows });
}
