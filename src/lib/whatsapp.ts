/**
 * WhatsApp notification helper.
 *
 * Real automatic sending uses Meta's official WhatsApp Cloud API. To enable it,
 * set these environment variables (in `.env`):
 *   WHATSAPP_TOKEN            - permanent access token from Meta Business system user
 *   WHATSAPP_PHONE_NUMBER_ID  - the "From" phone number id in Meta Business Manager
 *   WHATSAPP_API_VERSION      - optional, defaults to v21.0
 *
 * When those are not configured, the app still works fully: every notification
 * is logged with a ready-to-tap `wa.me` deep link so the admin can send it with
 * one tap from the Admin Panel's Bookings screen (manual fallback mode).
 */

export type WhatsAppSendResult = {
  method: "api" | "manual";
  success: boolean;
  errorMessage: string;
  waLink: string;
};

function normalizeIndianNumber(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length === 13 && digits.startsWith("091")) return `91${digits.slice(3)}`;
  return digits;
}

export function buildWaLink(phoneNumber: string, message: string): string {
  const normalized = normalizeIndianNumber(phoneNumber);
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${normalized}?text=${encoded}`;
}

export async function sendWhatsAppMessage(phoneNumber: string, message: string): Promise<WhatsAppSendResult> {
  const waLink = buildWaLink(phoneNumber, message);
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const apiVersion = process.env.WHATSAPP_API_VERSION || "v21.0";

  if (!token || !phoneNumberId) {
    return { method: "manual", success: false, errorMessage: "WhatsApp API not configured", waLink };
  }

  try {
    const to = normalizeIndianNumber(phoneNumber);
    const res = await fetch(`https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "text",
        text: { preview_url: false, body: message },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "Unknown error");
      return { method: "api", success: false, errorMessage: errText.slice(0, 500), waLink };
    }

    return { method: "api", success: true, errorMessage: "", waLink };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error sending WhatsApp message";
    return { method: "api", success: false, errorMessage, waLink };
  }
}

export function formatAdminBookingMessage(params: {
  bookingId: number;
  customerName: string;
  phone: string;
  address: string;
  landmark: string;
  categoryName: string;
  serviceName: string;
  preferredDate: string;
  timeSlotLabel: string;
  notes: string;
  businessName: string;
}): string {
  const {
    bookingId,
    customerName,
    phone,
    address,
    landmark,
    categoryName,
    serviceName,
    preferredDate,
    timeSlotLabel,
    notes,
    businessName,
  } = params;

  return [
    `*New Booking #${bookingId} - ${businessName}*`,
    ``,
    `*Customer:* ${customerName}`,
    `*Phone:* ${phone}`,
    `*Category:* ${categoryName}`,
    `*Service:* ${serviceName}`,
    `*Address:* ${address}${landmark ? ` (Near ${landmark})` : ""}`,
    `*Preferred Date:* ${preferredDate}`,
    `*Time Slot:* ${timeSlotLabel}`,
    notes ? `*Notes:* ${notes}` : ``,
    ``,
    `Please contact the customer to confirm.`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function formatTechnicianBookingMessage(params: {
  categoryName: string;
  serviceName: string;
  address: string;
  landmark: string;
  preferredDate: string;
  timeSlotLabel: string;
  businessName: string;
}): string {
  const { categoryName, serviceName, address, landmark, preferredDate, timeSlotLabel, businessName } = params;
  return [
    `*New Job Alert - ${businessName}*`,
    ``,
    `*Service:* ${categoryName} - ${serviceName}`,
    `*Address:* ${address}${landmark ? ` (Near ${landmark})` : ""}`,
    `*Date:* ${preferredDate}`,
    `*Time Slot:* ${timeSlotLabel}`,
    ``,
    `Please check with admin before visiting.`,
  ].join("\n");
}
