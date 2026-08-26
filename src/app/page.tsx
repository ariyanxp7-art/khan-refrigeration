import { db } from "@/db";
import { categories, services, timeSlots } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { getAllSettings } from "@/lib/settings";
import HomeClient from "@/components/HomeClient";
import type { CategoryDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [cats, allServices, slots, settings] = await Promise.all([
    db.select().from(categories).where(eq(categories.active, true)).orderBy(asc(categories.sortOrder)),
    db.select().from(services).where(eq(services.active, true)).orderBy(asc(services.sortOrder)),
    db.select().from(timeSlots).where(eq(timeSlots.active, true)).orderBy(asc(timeSlots.sortOrder)),
    getAllSettings(),
  ]);

  const categoriesWithServices: CategoryDTO[] = cats.map((cat) => ({
    ...cat,
    services: allServices
      .filter((s) => s.categoryId === cat.id)
      .map((s) => ({ ...s })),
  }));

  return (
    <HomeClient
      categories={categoriesWithServices}
      timeSlots={slots}
      businessName={settings.business_name}
      tagline={settings.business_tagline}
      whatsappNumber={settings.admin_whatsapp_number}
      businessHours={settings.business_hours}
    />
  );
}
