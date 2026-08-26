import "dotenv/config";
import { db } from "@/db";
import { adminUsers, categories, services, timeSlots, technicianNumbers, settings } from "@/db/schema";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

async function upsertAdmin(username: string, password: string) {
  const existing = await db.select().from(adminUsers).where(eq(adminUsers.username, username)).limit(1);
  const passwordHash = await bcrypt.hash(password, 10);
  if (existing.length === 0) {
    await db.insert(adminUsers).values({ username, passwordHash });
    console.log(`Created admin user "${username}"`);
  } else {
    await db.update(adminUsers).set({ passwordHash }).where(eq(adminUsers.username, username));
    console.log(`Updated admin user "${username}" password`);
  }
}

async function seedCategoriesAndServices() {
  const existingCats = await db.select().from(categories);
  if (existingCats.length > 0) {
    console.log("Categories already exist, skipping category seed.");
    return;
  }

  const categoryDefs = [
    {
      slug: "ac-repair",
      name: "AC Repair & Service",
      description: "Gas charging, installation, PCB repair, compressor repair & full servicing.",
      icon: "snowflake",
      sortOrder: 1,
      services: [
        { name: "AC General Service", price: "499", priceType: "starting_from" as const, duration: 45 },
        { name: "Gas Charging (Refilling)", price: "1499", priceType: "starting_from" as const, duration: 90 },
        { name: "New AC Installation", price: "1199", priceType: "starting_from" as const, duration: 120 },
        { name: "PCB Repair", price: "899", priceType: "starting_from" as const, duration: 90 },
        { name: "Compressor Repair / Replacement", price: "2999", priceType: "starting_from" as const, duration: 150 },
      ],
    },
    {
      slug: "microwave-repair",
      name: "Microwave Repair",
      description: "Magnetron, capacitor, fan motor & PCB repair for all brands.",
      icon: "microwave",
      sortOrder: 2,
      services: [
        { name: "Microwave General Checkup", price: "299", priceType: "starting_from" as const, duration: 30 },
        { name: "Magnetron Replacement", price: "1299", priceType: "starting_from" as const, duration: 60 },
        { name: "Capacitor Replacement", price: "499", priceType: "starting_from" as const, duration: 45 },
        { name: "Fan Motor Repair", price: "599", priceType: "starting_from" as const, duration: 45 },
        { name: "PCB / Circuit Board Repair", price: "899", priceType: "starting_from" as const, duration: 60 },
      ],
    },
    {
      slug: "geyser-service",
      name: "Geyser Service",
      description: "Heater coil & thermostat replacement, leakage fix and full servicing.",
      icon: "flame",
      sortOrder: 3,
      services: [
        { name: "Geyser General Service", price: "399", priceType: "starting_from" as const, duration: 45 },
        { name: "Heater Coil (Element) Replacement", price: "799", priceType: "starting_from" as const, duration: 60 },
        { name: "Thermostat Replacement", price: "599", priceType: "starting_from" as const, duration: 45 },
        { name: "New Geyser Installation", price: "699", priceType: "starting_from" as const, duration: 60 },
      ],
    },
    {
      slug: "pest-control",
      name: "Pest Control",
      description: "Cockroach, termite, bed bug, rodent & mosquito control treatments.",
      icon: "bug",
      sortOrder: 4,
      services: [
        { name: "Cockroach Control", price: "699", priceType: "starting_from" as const, duration: 60 },
        { name: "Termite Control", price: "1999", priceType: "starting_from" as const, duration: 120 },
        { name: "Bed Bug Control", price: "1499", priceType: "starting_from" as const, duration: 90 },
        { name: "Rodent Control", price: "999", priceType: "starting_from" as const, duration: 60 },
        { name: "Mosquito Control", price: "799", priceType: "starting_from" as const, duration: 60 },
      ],
    },
  ];

  for (const cat of categoryDefs) {
    const [inserted] = await db
      .insert(categories)
      .values({
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
        sortOrder: cat.sortOrder,
      })
      .returning();

    for (let i = 0; i < cat.services.length; i++) {
      const svc = cat.services[i];
      await db.insert(services).values({
        categoryId: inserted.id,
        name: svc.name,
        price: svc.price,
        priceType: svc.priceType,
        durationMinutes: svc.duration,
        sortOrder: i + 1,
      });
    }

    // seed 3 empty technician slots per category by default (admin can add up to 10)
    for (let slot = 1; slot <= 3; slot++) {
      await db.insert(technicianNumbers).values({
        categoryId: inserted.id,
        slotNumber: slot,
        technicianName: "",
        phoneNumber: "",
        active: false,
      });
    }

    console.log(`Seeded category "${cat.name}" with ${cat.services.length} services`);
  }
}

async function seedTimeSlots() {
  const existing = await db.select().from(timeSlots);
  if (existing.length > 0) {
    console.log("Time slots already exist, skipping.");
    return;
  }
  const slots = [
    "9:00 AM - 11:00 AM",
    "11:00 AM - 1:00 PM",
    "1:00 PM - 3:00 PM",
    "3:00 PM - 5:00 PM",
    "5:00 PM - 7:00 PM",
    "7:00 PM - 9:00 PM",
  ];
  for (let i = 0; i < slots.length; i++) {
    await db.insert(timeSlots).values({ label: slots[i], sortOrder: i + 1 });
  }
  console.log(`Seeded ${slots.length} time slots`);
}

async function seedSettings() {
  const defaults: Record<string, string> = {
    business_name: "Khan Refrigeration",
    business_tagline: "Trusted AC, Microwave, Geyser & Pest Control Experts",
    admin_whatsapp_number: "9091021202",
    business_address: "Available across your city",
    business_hours: "Mon - Sun: 8:00 AM - 9:00 PM",
    support_email: "",
  };
  for (const [key, value] of Object.entries(defaults)) {
    const existing = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
    if (existing.length === 0) {
      await db.insert(settings).values({ key, value });
    }
  }
  console.log("Seeded default settings");
}

async function main() {
  await upsertAdmin("admin", "KhanAdmin@9091021202");
  await seedCategoriesAndServices();
  await seedTimeSlots();
  await seedSettings();
  console.log("Seed complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
