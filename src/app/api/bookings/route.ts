import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, categories, services, timeSlots, technicianNumbers, notificationLogs } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getAllSettings } from "@/lib/settings";
import { sendWhatsAppMessage, formatAdminBookingMessage, formatTechnicianBookingMessage } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

const bookingSchema = z.object({
  customerName: z.string().min(2).max(120),
  phone: z
    .string()
    .min(10)
    .max(20)
    .regex(/^[0-9+\-\s]+$/, "Enter a valid phone number"),
  address: z.string().min(5).max(500),
  landmark: z.string().max(160).optional().default(""),
  categoryId: z.number().int(),
  serviceId: z.number().int().optional(),
  timeSlotId: z.number().int().optional(),
  preferredDate: z.string().min(1).max(20),
  notes: z.string().max(500).optional().default(""),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid booking data" }, { status: 400 });
    }
    const data = parsed.data;

    const [category] = await db.select().from(categories).where(eq(categories.id, data.categoryId)).limit(1);
    if (!category) {
      return NextResponse.json({ error: "Selected category not found" }, { status: 400 });
    }

    let serviceName = "General Service";
    if (data.serviceId) {
      const [service] = await db.select().from(services).where(eq(services.id, data.serviceId)).limit(1);
      if (service) serviceName = service.name;
    }

    let timeSlotLabel = "Any time";
    if (data.timeSlotId) {
      const [slot] = await db.select().from(timeSlots).where(eq(timeSlots.id, data.timeSlotId)).limit(1);
      if (slot) timeSlotLabel = slot.label;
    }

    const [booking] = await db
      .insert(bookings)
      .values({
        customerName: data.customerName,
        phone: data.phone,
        address: data.address,
        landmark: data.landmark,
        categoryId: data.categoryId,
        serviceId: data.serviceId,
        timeSlotId: data.timeSlotId,
        preferredDate: data.preferredDate,
        notes: data.notes,
      })
      .returning();

    const settings = await getAllSettings();
    const businessName = settings.business_name || "Khan Refrigeration";
    const adminNumber = settings.admin_whatsapp_number || "9091021202";

    // 1) Full details to the admin
    const adminMessage = formatAdminBookingMessage({
      bookingId: booking.id,
      customerName: data.customerName,
      phone: data.phone,
      address: data.address,
      landmark: data.landmark || "",
      categoryName: category.name,
      serviceName,
      preferredDate: data.preferredDate,
      timeSlotLabel,
      notes: data.notes || "",
      businessName,
    });

    const adminResult = await sendWhatsAppMessage(adminNumber, adminMessage);
    await db.insert(notificationLogs).values({
      bookingId: booking.id,
      recipientType: "admin",
      phoneNumber: adminNumber,
      message: adminMessage,
      waLink: adminResult.waLink,
      method: adminResult.method,
      success: adminResult.success,
      errorMessage: adminResult.errorMessage,
    });

    // 2) Address + timing only, to up to 10 technician numbers assigned to this category
    const technicians = await db
      .select()
      .from(technicianNumbers)
      .where(and(eq(technicianNumbers.categoryId, data.categoryId), eq(technicianNumbers.active, true)));

    const validTechnicians = technicians.filter((t) => t.phoneNumber && t.phoneNumber.trim().length >= 10);

    const technicianMessage = formatTechnicianBookingMessage({
      categoryName: category.name,
      serviceName,
      address: data.address,
      landmark: data.landmark || "",
      preferredDate: data.preferredDate,
      timeSlotLabel,
      businessName,
    });

    const notifiedNumbers: string[] = [];
    for (const tech of validTechnicians) {
      const result = await sendWhatsAppMessage(tech.phoneNumber, technicianMessage);
      await db.insert(notificationLogs).values({
        bookingId: booking.id,
        recipientType: "technician",
        phoneNumber: tech.phoneNumber,
        message: technicianMessage,
        waLink: result.waLink,
        method: result.method,
        success: result.success,
        errorMessage: result.errorMessage,
      });
      notifiedNumbers.push(tech.phoneNumber);
    }

    await db
      .update(bookings)
      .set({ adminNotified: adminResult.success, technicianNumbersNotified: notifiedNumbers })
      .where(eq(bookings.id, booking.id));

    return NextResponse.json(
      {
        booking,
        confirmationMessage: `Thanks ${data.customerName}! Your ${category.name} booking is received. Our team will contact you shortly on WhatsApp/call.`,
      },
      { status: 201 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create booking";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
