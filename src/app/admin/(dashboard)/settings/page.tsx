"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, CheckCircle2, Info } from "lucide-react";

const FIELDS: { key: string; label: string; placeholder: string; hint?: string }[] = [
  { key: "business_name", label: "Business Name", placeholder: "Khan Refrigeration" },
  { key: "business_tagline", label: "Tagline", placeholder: "Trusted AC, Microwave, Geyser & Pest Control Experts" },
  {
    key: "admin_whatsapp_number",
    label: "Admin WhatsApp Number",
    placeholder: "9091021202",
    hint: "This number always receives FULL booking details (name, phone, address, service, notes) for every category.",
  },
  { key: "business_address", label: "Business Address", placeholder: "Available across your city" },
  { key: "business_hours", label: "Business Hours", placeholder: "Mon - Sun: 8:00 AM - 9:00 PM" },
  { key: "support_email", label: "Support Email (optional)", placeholder: "support@khanrefrigeration.com" },
];

export default function AdminSettingsPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        setValues(data.settings || {});
        setLoading(false);
      });
  }, []);

  async function save() {
    setSaving(true);
    setSaved(false);
    await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Settings</h1>
      <p className="mt-1 text-sm text-slate-400">Business info shown on the website and the number that receives full booking details.</p>

      <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
        <Info size={16} className="mt-0.5 shrink-0" />
        Want fully-automatic WhatsApp sending (no manual taps)? Ask your developer to add a WhatsApp Cloud API
        <code className="mx-1 rounded bg-black/30 px-1">WHATSAPP_TOKEN</code> and
        <code className="mx-1 rounded bg-black/30 px-1">WHATSAPP_PHONE_NUMBER_ID</code> in the server environment. Until then,
        every notification is logged with a ready-to-tap WhatsApp link in Bookings.
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-slate-400">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        <div className="mt-6 max-w-2xl space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          {FIELDS.map((field) => (
            <label key={field.key} className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-300">{field.label}</span>
              <input
                value={values[field.key] ?? ""}
                onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.target.value }))}
                placeholder={field.placeholder}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-amber-400"
              />
              {field.hint && <span className="mt-1 block text-[11px] text-slate-500">{field.hint}</span>}
            </label>
          ))}

          <button onClick={save} disabled={saving} className="btn-gold flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold disabled:opacity-60">
            {saving ? <Loader2 size={15} className="animate-spin" /> : saved ? <CheckCircle2 size={15} /> : <Save size={15} />}
            {saving ? "Saving..." : saved ? "Saved!" : "Save Settings"}
          </button>
        </div>
      )}
    </div>
  );
}
