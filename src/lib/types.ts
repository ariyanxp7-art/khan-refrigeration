export type ServiceDTO = {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  price: string;
  priceType: "fixed" | "starting_from";
  durationMinutes: number;
  active: boolean;
  sortOrder: number;
};

export type CategoryDTO = {
  id: number;
  slug: string;
  name: string;
  description: string;
  icon: string;
  active: boolean;
  sortOrder: number;
  services: ServiceDTO[];
};

export type TimeSlotDTO = {
  id: number;
  label: string;
  active: boolean;
  sortOrder: number;
};

export type BookingDTO = {
  id: number;
  customerName: string;
  phone: string;
  address: string;
  landmark: string;
  preferredDate: string;
  notes: string;
  status: "pending" | "confirmed" | "in_progress" | "completed" | "cancelled";
  adminNotified: boolean;
  technicianNumbersNotified: string[];
  createdAt: string;
  categoryName: string | null;
  categoryId: number;
  serviceName: string | null;
  timeSlotLabel: string | null;
};

export type TechnicianDTO = {
  id: number;
  categoryId: number;
  slotNumber: number;
  technicianName: string;
  phoneNumber: string;
  active: boolean;
};
