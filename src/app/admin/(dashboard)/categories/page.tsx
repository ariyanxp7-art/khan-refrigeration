"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, ChevronDown, ChevronUp, Save, Pencil } from "lucide-react";
import CategoryIcon from "@/components/CategoryIcon";
import type { CategoryDTO, ServiceDTO } from "@/lib/types";

const ICON_OPTIONS = ["snowflake", "microwave", "flame", "bug", "wrench"];

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [newCat, setNewCat] = useState({ slug: "", name: "", description: "", icon: "wrench" });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const [catRes, svcRes] = await Promise.all([fetch("/api/admin/categories"), fetch("/api/admin/services")]);
    const catData = await catRes.json();
    const svcData = await svcRes.json();
    const merged: CategoryDTO[] = (catData.categories || []).map((c: CategoryDTO) => ({
      ...c,
      services: (svcData.services || []).filter((s: ServiceDTO) => s.categoryId === c.id),
    }));
    setCategories(merged);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function createCategory() {
    setError("");
    if (!newCat.slug || !newCat.name) {
      setError("Slug and name are required.");
      return;
    }
    setCreating(true);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCat),
    });
    const data = await res.json();
    setCreating(false);
    if (!res.ok) {
      setError(data.error || "Failed to create category");
      return;
    }
    setNewCat({ slug: "", name: "", description: "", icon: "wrench" });
    load();
  }

  async function updateCategory(id: number, patch: Partial<CategoryDTO>) {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    await fetch(`/api/admin/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  }

  async function deleteCategory(id: number) {
    if (!confirm("Delete this category and all its services? This cannot be undone.")) return;
    await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    load();
  }

  async function createService(categoryId: number) {
    await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId, name: "New Service", price: "0", priceType: "starting_from", durationMinutes: 60 }),
    });
    load();
  }

  async function updateService(id: number, patch: Partial<ServiceDTO>) {
    setCategories((prev) =>
      prev.map((c) => ({ ...c, services: c.services.map((s) => (s.id === id ? { ...s, ...patch } : s)) })),
    );
    await fetch(`/api/admin/services/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  }

  async function deleteService(id: number) {
    if (!confirm("Delete this service?")) return;
    await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Categories &amp; Pricing</h1>
      <p className="mt-1 text-sm text-slate-400">Add new categories, manage services and update pricing anytime.</p>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h2 className="text-sm font-bold text-white">Add New Category</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            value={newCat.name}
            onChange={(e) => setNewCat((v) => ({ ...v, name: e.target.value }))}
            placeholder="Category name"
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-amber-400"
          />
          <input
            value={newCat.slug}
            onChange={(e) => setNewCat((v) => ({ ...v, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") }))}
            placeholder="slug-like-this"
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-amber-400"
          />
          <input
            value={newCat.description}
            onChange={(e) => setNewCat((v) => ({ ...v, description: e.target.value }))}
            placeholder="Short description"
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-amber-400 sm:col-span-2"
          />
          <select
            value={newCat.icon}
            onChange={(e) => setNewCat((v) => ({ ...v, icon: e.target.value }))}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-amber-400"
          >
            {ICON_OPTIONS.map((i) => (
              <option key={i} value={i} className="bg-[#0a1e33]">
                {i}
              </option>
            ))}
          </select>
        </div>
        {error && <p className="mt-2 text-sm text-rose-400">{error}</p>}
        <button
          onClick={createCategory}
          disabled={creating}
          className="btn-gold mt-4 flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold disabled:opacity-60"
        >
          {creating ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />} Add Category
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-slate-400">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {categories.map((cat) => (
            <div key={cat.id} className="rounded-2xl border border-white/10 bg-white/[0.03]">
              <div className="flex flex-wrap items-center gap-4 px-5 py-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-500/15 text-sky-300">
                  <CategoryIcon icon={cat.icon} className="h-5 w-5" />
                </div>
                <div className="min-w-[160px] flex-1">
                  <input
                    defaultValue={cat.name}
                    onBlur={(e) => e.target.value !== cat.name && updateCategory(cat.id, { name: e.target.value })}
                    className="w-full bg-transparent text-sm font-bold text-white outline-none"
                  />
                  <p className="text-xs text-slate-500">/{cat.slug} · {cat.services.length} services</p>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <input type="checkbox" checked={cat.active} onChange={(e) => updateCategory(cat.id, { active: e.target.checked })} className="h-4 w-4 accent-amber-400" />
                  Active
                </label>
                <button onClick={() => deleteCategory(cat.id)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-rose-400 hover:bg-rose-400/10">
                  <Trash2 size={15} />
                </button>
                <button
                  onClick={() => setExpanded(expanded === cat.id ? null : cat.id)}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/5"
                >
                  {expanded === cat.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
              </div>

              {expanded === cat.id && (
                <div className="border-t border-white/10 px-5 py-4">
                  <textarea
                    defaultValue={cat.description}
                    onBlur={(e) => e.target.value !== cat.description && updateCategory(cat.id, { description: e.target.value })}
                    rows={2}
                    className="mb-4 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 outline-none focus:border-amber-400"
                  />
                  <div className="space-y-2">
                    {cat.services.map((svc) => (
                      <div key={svc.id} className="grid grid-cols-2 items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3 sm:grid-cols-6">
                        <input
                          defaultValue={svc.name}
                          onBlur={(e) => e.target.value !== svc.name && updateService(svc.id, { name: e.target.value })}
                          className="col-span-2 bg-transparent text-sm font-semibold text-white outline-none sm:col-span-2"
                          placeholder="Service name"
                        />
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-slate-500">₹</span>
                          <input
                            defaultValue={svc.price}
                            onBlur={(e) => e.target.value !== svc.price && updateService(svc.id, { price: e.target.value })}
                            className="w-full rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-xs text-amber-300 outline-none"
                          />
                        </div>
                        <select
                          defaultValue={svc.priceType}
                          onChange={(e) => updateService(svc.id, { priceType: e.target.value as ServiceDTO["priceType"] })}
                          className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-xs text-slate-300 outline-none"
                        >
                          <option value="starting_from" className="bg-[#0a1e33]">Starting from</option>
                          <option value="fixed" className="bg-[#0a1e33]">Fixed</option>
                        </select>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            defaultValue={svc.durationMinutes}
                            onBlur={(e) => Number(e.target.value) !== svc.durationMinutes && updateService(svc.id, { durationMinutes: Number(e.target.value) })}
                            className="w-full rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-xs text-slate-300 outline-none"
                          />
                          <span className="text-[10px] text-slate-500">min</span>
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          <label className="flex items-center gap-1 text-[10px] text-slate-400">
                            <input type="checkbox" checked={svc.active} onChange={(e) => updateService(svc.id, { active: e.target.checked })} className="h-3.5 w-3.5 accent-amber-400" />
                            Active
                          </label>
                          <button onClick={() => deleteService(svc.id)} className="grid h-7 w-7 place-items-center rounded-md text-rose-400 hover:bg-rose-400/10">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => createService(cat.id)}
                    className="mt-3 flex items-center gap-1.5 rounded-lg border border-dashed border-white/20 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
                  >
                    <Plus size={13} /> Add Service
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <p className="mt-6 flex items-center gap-2 text-xs text-slate-500">
        <Pencil size={12} /> Tip: click into a field, edit, then click away (or press Tab) to save. Changes reflect instantly on the live website.
      </p>
      <p className="hidden items-center gap-2 text-xs text-slate-500">
        <Save size={12} />
      </p>
    </div>
  );
}
