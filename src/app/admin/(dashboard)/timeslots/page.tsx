"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, GripVertical } from "lucide-react";
import type { TimeSlotDTO } from "@/lib/types";

export default function AdminTimeSlotsPage() {
  const [slots, setSlots] = useState<TimeSlotDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [newLabel, setNewLabel] = useState("");
  const [creating, setCreating] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/timeslots");
    const data = await res.json();
    setSlots(data.timeSlots || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function createSlot() {
    if (!newLabel.trim()) return;
    setCreating(true);
    await fetch("/api/admin/timeslots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label: newLabel, sortOrder: slots.length + 1 }),
    });
    setNewLabel("");
    setCreating(false);
    load();
  }

  async function updateSlot(id: number, patch: Partial<TimeSlotDTO>) {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    await fetch(`/api/admin/timeslots/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  }

  async function deleteSlot(id: number) {
    if (!confirm("Delete this time slot?")) return;
    await fetch(`/api/admin/timeslots/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Time Slots</h1>
      <p className="mt-1 text-sm text-slate-400">Manage the time slots customers can choose from while booking.</p>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center">
        <input
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="e.g. 9:00 AM - 11:00 AM"
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-amber-400"
        />
        <button onClick={createSlot} disabled={creating} className="btn-gold flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold disabled:opacity-60">
          {creating ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />} Add Slot
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-slate-400">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        <div className="mt-6 space-y-2">
          {slots.length === 0 && <p className="text-sm text-slate-500">No time slots yet. Add one above.</p>}
          {slots.map((slot) => (
            <div key={slot.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <GripVertical size={16} className="text-slate-600" />
              <input
                defaultValue={slot.label}
                onBlur={(e) => e.target.value !== slot.label && updateSlot(slot.id, { label: e.target.value })}
                className="flex-1 bg-transparent text-sm font-semibold text-white outline-none"
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <input type="checkbox" checked={slot.active} onChange={(e) => updateSlot(slot.id, { active: e.target.checked })} className="h-4 w-4 accent-amber-400" />
                Active
              </label>
              <button onClick={() => deleteSlot(slot.id)} className="grid h-8 w-8 place-items-center rounded-lg text-rose-400 hover:bg-rose-400/10">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
