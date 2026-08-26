import { db } from "@/db";
import { bookings, categories, services, timeSlots } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { ClipboardList, Boxes, Clock3, TrendingUp } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const allBookings = await db
    .select({
      id: bookings.id,
      customerName: bookings.customerName,
      phone: bookings.phone,
      status: bookings.status,
      createdAt: bookings.createdAt,
      categoryName: categories.name,
      serviceName: services.name,
      timeSlotLabel: timeSlots.label,
      preferredDate: bookings.preferredDate,
    })
    .from(bookings)
    .leftJoin(categories, eq(bookings.categoryId, categories.id))
    .leftJoin(services, eq(bookings.serviceId, services.id))
    .leftJoin(timeSlots, eq(bookings.timeSlotId, timeSlots.id))
    .orderBy(desc(bookings.createdAt))
    .limit(8);

  const allCategories = await db.select().from(categories);
  const totalBookingsResult = await db.select().from(bookings);
  const pendingCount = totalBookingsResult.filter((b) => b.status === "pending").length;
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysCount = totalBookingsResult.filter((b) => b.preferredDate === todayStr).length;

  const stats = [
    { label: "Total Bookings", value: totalBookingsResult.length, icon: ClipboardList, color: "from-sky-400 to-cyan-600" },
    { label: "Pending Bookings", value: pendingCount, icon: TrendingUp, color: "from-amber-300 to-amber-500" },
    { label: "Today's Bookings", value: todaysCount, icon: Clock3, color: "from-emerald-400 to-emerald-600" },
    { label: "Active Categories", value: allCategories.filter((c) => c.active).length, icon: Boxes, color: "from-fuchsia-400 to-purple-600" },
  ];

  const statusColors: Record<string, string> = {
    pending: "bg-amber-400/15 text-amber-300",
    confirmed: "bg-sky-400/15 text-sky-300",
    in_progress: "bg-purple-400/15 text-purple-300",
    completed: "bg-emerald-400/15 text-emerald-300",
    cancelled: "bg-rose-400/15 text-rose-300",
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-400">Overview of your bookings and business performance.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="glass-panel rounded-2xl p-5">
            <div className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${s.color} text-white`}>
              <s.icon size={20} />
            </div>
            <p className="mt-4 text-2xl font-extrabold">{s.value}</p>
            <p className="text-xs text-slate-400">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-base font-bold">Recent Bookings</h2>
          <Link href="/admin/bookings" className="text-xs font-semibold text-amber-300 hover:underline">
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="text-xs uppercase text-slate-500">
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Category / Service</th>
                <th className="px-5 py-3">Date / Slot</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {allBookings.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                    No bookings yet.
                  </td>
                </tr>
              )}
              {allBookings.map((b) => (
                <tr key={b.id} className="border-t border-white/5">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-white">{b.customerName}</p>
                    <p className="text-xs text-slate-500">{b.phone}</p>
                  </td>
                  <td className="px-5 py-3 text-slate-300">
                    {b.categoryName} <span className="text-slate-500">/ {b.serviceName ?? "—"}</span>
                  </td>
                  <td className="px-5 py-3 text-slate-300">
                    {b.preferredDate} <span className="text-slate-500">· {b.timeSlotLabel ?? "—"}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusColors[b.status]}`}>
                      {b.status.replace("_", " ")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
