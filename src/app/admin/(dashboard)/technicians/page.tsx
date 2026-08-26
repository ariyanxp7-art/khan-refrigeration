"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Phone, Info } from "lucide-react";
import CategoryIcon from "@/components/CategoryIcon";
import type { CategoryDTO, TechnicianDTO } from "@/lib/types";

export default function AdminTechniciansPage() {
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingFor, setAddingFor] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    const [catRes, techRes] = await Promise.all([fetch("/api/admin/categories"), fetch("/api/admin/technicians")]);
    const catData = await catRes.json();
    const techData = await techRes.json();
    setCategories(catData.categories || []);
    setTechnicians(techData.technicians || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function addSlot(categoryId: number) {
    setAddingFor(categoryId);
    const res = await fetch("/api/admin/technicians", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId, technicianName: "", phoneNumber: "", active: false }),
    });
    setAddingFor(null);
    if (res.ok) load();
    else {
      const data = await res.json();
      alert(data.error || "Failed to add slot");
    }
  }

  async function updateSlot(id: number, patch: Partial<TechnicianDTO>) {
    setTechnicians((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    await fetch(`/api/admin/technicians/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  }

  async function deleteSlot(id: number) {
    if (!confirm("Remove this technician slot?")) return;
    await fetch(`/api/admin/technicians/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Technician WhatsApp Numbers</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-400">
        Add up to 10 technician WhatsApp numbers per category. When a customer books that category, only the
        <span className="font-semibold text-amber-300"> address &amp; timing </span> is sent to these numbers. The full
        booking details (name, phone, address, notes) always go to your Admin WhatsApp number configured in Settings.
      </p>

      <div className="mt-4 flex items-start gap-2 rounded-xl border border-sky-400/20 bg-sky-400/10 px-4 py-3 text-xs text-sky-200">
        <Info size={16} className="mt-0.5 shrink-0" />
        Leave phone number empty or mark inactive to skip a slot — only active slots with a valid number are notified.
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-slate-400">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {categories.map((cat) => {
            const slots = technicians.filter((t) => t.categoryId === cat.id).sort((a, b) => a.slotNumber - b.slotNumber);
            return (
              <div key={cat.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-sky-500/15 text-sky-300">
                      <CategoryIcon icon={cat.icon} className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{cat.name}</p>
                      <p className="text-xs text-slate-500">{slots.length}/10 slots used</p>
                    </div>
                  </div>
                  <button
                    onClick={() => addSlot(cat.id)}
                    disabled={slots.length >= 10 || addingFor === cat.id}
                    className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/5 disabled:opacity-40"
                  >
                    {addingFor === cat.id ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />} Add Slot
                  </button>
                </div>

                {slots.length === 0 ? (
                  <p className="text-sm text-slate-500">No technician slots yet. Click &quot;Add Slot&quot; to add one.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {slots.map((slot) => (
                      <div key={slot.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                            Slot {slot.slotNumber}
                          </span>
                          <div className="flex items-center gap-2">
                            <label className="flex items-center gap-1 text-[10px] text-slate-400">
                              <input type="checkbox" checked={slot.active} onChange={(e) => updateSlot(slot.id, { active: e.target.checked })} className="h-3.5 w-3.5 accent-amber-400" />
                              Active
                            </label>
                            <button onClick={() => deleteSlot(slot.id)} className="grid h-6 w-6 place-items-center rounded text-rose-400 hover:bg-rose-400/10">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                        <input
                          defaultValue={slot.technicianName}
                          onBlur={(e) => e.target.value !== slot.technicianName && updateSlot(slot.id, { technicianName: e.target.value })}
                          placeholder="Technician name (optional)"
                          className="mb-2 w-full rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                        />
                        <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
                          <Phone size={12} className="text-slate-500" />
                          <input
                            defaultValue={slot.phoneNumber}
                            onBlur={(e) => e.target.value !== slot.phoneNumber && updateSlot(slot.id, { phoneNumber: e.target.value })}
                            placeholder="10-digit WhatsApp number"
                            className="w-full bg-transparent text-xs text-white outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
