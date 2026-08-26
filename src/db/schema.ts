import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  numeric,
  pgEnum,
  jsonb,
  varchar,
} from "drizzle-orm/pg-core";

export const bookingStatusEnum = pgEnum("booking_status", [
  "pending",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
]);

export const priceTypeEnum = pgEnum("price_type", ["fixed", "starting_from"]);

// ---------- Admin users ----------
export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 64 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- Service categories ----------
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description").default("").notNull(),
  icon: varchar("icon", { length: 40 }).default("wrench").notNull(),
  active: boolean("active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- Individual services within a category ----------
export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 160 }).notNull(),
  description: text("description").default("").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  priceType: priceTypeEnum("price_type").default("starting_from").notNull(),
  durationMinutes: integer("duration_minutes").default(60).notNull(),
  active: boolean("active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- Time slots (global, reusable across categories) ----------
export const timeSlots = pgTable("time_slots", {
  id: serial("id").primaryKey(),
  label: varchar("label", { length: 60 }).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- Technician WhatsApp number slots per category (up to 10) ----------
export const technicianNumbers = pgTable("technician_numbers", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "cascade" }),
  slotNumber: integer("slot_number").notNull(),
  technicianName: varchar("technician_name", { length: 120 }).default("").notNull(),
  phoneNumber: varchar("phone_number", { length: 20 }).default("").notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- Editable app settings (key/value) ----------
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 80 }).notNull().unique(),
  value: text("value").default("").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ---------- Notification logs (WhatsApp delivery trail) ----------
export const notificationLogs = pgTable("notification_logs", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id")
    .notNull()
    .references(() => bookings.id, { onDelete: "cascade" }),
  recipientType: varchar("recipient_type", { length: 20 }).notNull(), // "admin" | "technician"
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  message: text("message").notNull(),
  waLink: text("wa_link").notNull(),
  method: varchar("method", { length: 20 }).notNull(), // "api" | "manual"
  success: boolean("success").default(false).notNull(),
  errorMessage: text("error_message").default("").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- Bookings ----------
export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  customerName: varchar("customer_name", { length: 120 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  address: text("address").notNull(),
  landmark: varchar("landmark", { length: 160 }).default("").notNull(),
  categoryId: integer("category_id")
    .notNull()
    .references(() => categories.id),
  serviceId: integer("service_id").references(() => services.id),
  timeSlotId: integer("time_slot_id").references(() => timeSlots.id),
  preferredDate: varchar("preferred_date", { length: 20 }).notNull(),
  notes: text("notes").default("").notNull(),
  status: bookingStatusEnum("status").default("pending").notNull(),
  adminNotified: boolean("admin_notified").default(false).notNull(),
  technicianNumbersNotified: jsonb("technician_numbers_notified").$type<string[]>().default([]).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
