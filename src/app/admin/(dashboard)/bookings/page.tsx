"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCcw, X, ExternalLink, CheckCircle2, XCircle } from "lucide-react";
import type { BookingDTO } from "@/lib/types";

type LogEntry = {
  id: number;
  bookingId: number;
  recipientType: string;
  phoneNumber: string;
  message: string;
  waLink: string;
  method: string;
  success: boolean;
  errorMessage: string;
  createdAt: string;
};

const STATUS_OPTIONS = ["pending", "confirmed", "in_progress", "completed", "cancelled"] as const;

const statusColors: Record<string, string> = {
  pending: "bg-amber-400/15 text-amber-300",
  confirmed: "bg-sky-400/15 text-sky-300",
  in_progress: "bg-purple-400/15 text-purple-300",
  completed: "bg-emerald-400/15 text-emerald-300",
  cancelled: "bg-rose-400/15 text-rose-300",
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<BookingDTO | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [filter, setFilter] = useState<string>("all");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/bookings");
    const data = await res.json();
    setBookings(data.bookings || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: number, status: string) {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: status as BookingDTO["status"] } : b)));
    await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }

  async function openLogs(booking: BookingDTO) {
    setSelected(booking);
    setLogsLoading(true);
    const res = await fetch(`/api/admin/bookings/${booking.id}`);
    const data = await res.json();
    setLogs(data.logs || []);
    setLogsLoading(false);
  }

  const filtered = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Bookings</h1>
          <p className="mt-1 text-sm text-slate-400">All customer bookings with WhatsApp notification status.</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold hover:bg-white/5">
          <RefreshCcw size={15} /> Refresh
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {["all", ...STATUS_OPTIONS].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
              filter === s ? "bg-amber-400 text-[#1b1204]" : "border border-white/15 text-slate-300 hover:bg-white/5"
            }`}
          >
            {s.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03]">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <Loader2 className="animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr className="text-xs uppercase text-slate-500">
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Category / Service</th>
                  <th className="px-5 py-3">Address</th>
                  <th className="px-5 py-3">Date / Slot</th>
                  <th className="px-5 py-3">Notified</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                      No bookings found.
                    </td>
                  </tr>
                )}
                {filtered.map((b) => (
                  <tr key={b.id} className="border-t border-white/5 align-top">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-white">{b.customerName}</p>
                      <p className="text-xs text-slate-500">{b.phone}</p>
                      <p className="text-[11px] text-slate-600">{new Date(b.createdAt).toLocaleString()}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-300">
                      {b.categoryName}
                      <br />
                      <span className="text-xs text-slate-500">{b.serviceName ?? "—"}</span>
                    </td>
                    <td className="max-w-[220px] px-5 py-3 text-slate-300">
                      <p className="truncate">{b.address}</p>
                      {b.landmark && <p className="text-xs text-slate-500">Near {b.landmark}</p>}
                    </td>
                    <td className="px-5 py-3 text-slate-300">
                      {b.preferredDate}
                      <br />
                      <span className="text-xs text-slate-500">{b.timeSlotLabel ?? "—"}</span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1 text-xs">
                        {b.adminNotified ? (
                          <CheckCircle2 size={14} className="text-emerald-400" />
                        ) : (
                          <XCircle size={14} className="text-rose-400" />
                        )}
                        Admin
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {b.technicianNumbersNotified?.length ?? 0} technician(s) notified
                      </p>
                      <button onClick={() => openLogs(b)} className="mt-1 text-xs font-semibold text-amber-300 hover:underline">
                        View log
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={b.status}
                        onChange={(e) => updateStatus(b.id, e.target.value)}
                        className={`rounded-lg border-0 px-2 py-1.5 text-xs font-semibold capitalize outline-none ${statusColors[b.status]}`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s} className="bg-[#0a1e33] text-white">
                            {s.replace("_", " ")}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3">
                      <a href={`tel:+91${b.phone.replace(/\D/g, "").slice(-10)}`} className="text-xs font-semibold text-sky-300 hover:underline">
                        Call
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#0a1e33] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold">Notification Log — Booking #{selected.id}</h3>
              <button onClick={() => setSelected(null)} className="grid h-8 w-8 place-items-center rounded-full bg-white/10">
                <X size={16} />
              </button>
            </div>
            {logsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="animate-spin" />
              </div>
            ) : logs.length === 0 ? (
              <p className="text-sm text-slate-400">No notification logs found.</p>
            ) : (
              <div className="space-y-3">
                {logs.map((log) => (
                  <div key={log.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                        {log.recipientType} · {log.phoneNumber}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${log.success ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-400/15 text-rose-300"}`}>
                        {log.success ? "Sent" : log.method === "manual" ? "Manual required" : "Failed"}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-xs text-slate-300">{log.message}</p>
                    {!log.success && (
                      <a href={log.waLink} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:underline">
                        Send manually on WhatsApp <ExternalLink size={12} />
                      </a>
                    )}
                    {log.errorMessage && <p className="mt-1 text-[11px] text-rose-400/80">{log.errorMessage}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
