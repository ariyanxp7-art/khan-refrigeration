"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ChevronRight, ChevronLeft, CheckCircle2, Loader2, MapPin, User, Phone, StickyNote, CalendarDays } from "lucide-react";
import type { CategoryDTO, TimeSlotDTO } from "@/lib/types";
import CategoryIcon from "@/components/CategoryIcon";

type Props = {
  categories: CategoryDTO[];
  timeSlots: TimeSlotDTO[];
  initialCategoryId?: number | null;
  onClose: () => void;
  whatsappNumber: string;
};

function nextDates(count: number) {
  const out: { value: string; label: string }[] = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const value = d.toISOString().slice(0, 10);
    const label =
      i === 0
        ? "Today"
        : i === 1
          ? "Tomorrow"
          : d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
    out.push({ value, label });
  }
  return out;
}

export default function BookingModal({ categories, timeSlots, initialCategoryId, onClose, whatsappNumber }: Props) {
  const [step, setStep] = useState<number>(initialCategoryId ? 2 : 1);
  const [categoryId, setCategoryId] = useState<number | null>(initialCategoryId ?? null);
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [preferredDate, setPreferredDate] = useState<string>(nextDates(1)[0].value);
  const [timeSlotId, setTimeSlotId] = useState<number | null>(timeSlots[0]?.id ?? null);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<string | null>(null);

  const dates = useMemo(() => nextDates(7), []);
  const selectedCategory = categories.find((c) => c.id === categoryId) ?? null;

  const totalSteps = 4;

  function goNext() {
    setError("");
    if (step === 1 && !categoryId) {
      setError("Please choose a service category to continue.");
      return;
    }
    if (step === 2 && !serviceId) {
      setError("Please choose the exact service you need.");
      return;
    }
    if (step === 3 && (!preferredDate || !timeSlotId)) {
      setError("Please choose a date and time slot.");
      return;
    }
    setStep((s) => Math.min(totalSteps, s + 1));
  }

  function goBack() {
    setError("");
    setStep((s) => Math.max(1, s - 1));
  }

  async function handleSubmit() {
    setError("");
    if (customerName.trim().length < 2) return setError("Please enter your full name.");
    if (phone.replace(/\D/g, "").length < 10) return setError("Please enter a valid 10-digit phone number.");
    if (address.trim().length < 5) return setError("Please enter your full address.");
    if (!categoryId) return setError("Please choose a category.");

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          address,
          landmark,
          categoryId,
          serviceId,
          timeSlotId,
          preferredDate,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      setSuccess(data.confirmationMessage || "Booking received! We'll contact you shortly.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const waFallbackLink = `https://wa.me/91${whatsappNumber.replace(/\D/g, "").slice(-10)}`;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4">
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", damping: 26, stiffness: 260 }}
        className="relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#0a1e33] shadow-2xl sm:max-w-lg sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-cyan-300/80">Khan Refrigeration</p>
            <h3 className="text-lg font-bold text-white">Book a Technician</h3>
          </div>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {!success && (
          <div className="flex gap-1.5 px-5 pt-4">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  i < step ? "bg-gradient-to-r from-amber-300 to-amber-500" : "bg-white/10"
                }`}
              />
            ))}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {success ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <div className="grid h-16 w-16 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
                <CheckCircle2 size={40} />
              </div>
              <h4 className="text-xl font-bold text-white">Booking Confirmed!</h4>
              <p className="text-sm text-slate-300">{success}</p>
              <a
                href={waFallbackLink}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400"
              >
                Chat with us on WhatsApp
              </a>
              <button onClick={onClose} className="mt-1 text-sm font-medium text-slate-400 underline underline-offset-4">
                Close
              </button>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.22 }}
              >
                {step === 1 && (
                  <div>
                    <p className="mb-3 text-sm font-semibold text-slate-300">Select a service category</p>
                    <div className="grid grid-cols-2 gap-3">
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => {
                            setCategoryId(cat.id);
                            setServiceId(null);
                          }}
                          className={`flex flex-col items-center gap-2 rounded-2xl border px-3 py-4 text-center transition ${
                            categoryId === cat.id
                              ? "border-amber-400 bg-amber-400/10 text-amber-300"
                              : "border-white/10 bg-white/5 text-slate-200 hover:border-white/25"
                          }`}
                        >
                          <CategoryIcon icon={cat.icon} className="h-7 w-7" />
                          <span className="text-xs font-semibold leading-tight">{cat.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 2 && selectedCategory && (
                  <div>
                    <p className="mb-3 text-sm font-semibold text-slate-300">
                      What exactly do you need for <span className="text-amber-300">{selectedCategory.name}</span>?
                    </p>
                    <div className="flex flex-col gap-2">
                      {selectedCategory.services.map((svc) => (
                        <button
                          key={svc.id}
                          onClick={() => setServiceId(svc.id)}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                            serviceId === svc.id
                              ? "border-amber-400 bg-amber-400/10"
                              : "border-white/10 bg-white/5 hover:border-white/25"
                          }`}
                        >
                          <span className="text-sm font-medium text-white">{svc.name}</span>
                          <span className="text-xs font-semibold text-amber-300">
                            {svc.priceType === "starting_from" ? "From " : ""}₹{svc.price}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-5">
                    <div>
                      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-300">
                        <CalendarDays size={16} /> Choose a date
                      </p>
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {dates.map((d) => (
                          <button
                            key={d.value}
                            onClick={() => setPreferredDate(d.value)}
                            className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                              preferredDate === d.value
                                ? "border-amber-400 bg-amber-400/10 text-amber-300"
                                : "border-white/10 bg-white/5 text-slate-200 hover:border-white/25"
                            }`}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-2 text-sm font-semibold text-slate-300">Preferred time slot</p>
                      <div className="grid grid-cols-2 gap-2">
                        {timeSlots.map((slot) => (
                          <button
                            key={slot.id}
                            onClick={() => setTimeSlotId(slot.id)}
                            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                              timeSlotId === slot.id
                                ? "border-amber-400 bg-amber-400/10 text-amber-300"
                                : "border-white/10 bg-white/5 text-slate-200 hover:border-white/25"
                            }`}
                          >
                            {slot.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-3">
                    <label className="block">
                      <span className="mb-1 flex items-center gap-2 text-xs font-semibold text-slate-300">
                        <User size={14} /> Full Name
                      </span>
                      <input
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-400"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 flex items-center gap-2 text-xs font-semibold text-slate-300">
                        <Phone size={14} /> WhatsApp / Mobile Number
                      </span>
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        inputMode="tel"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-400"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 flex items-center gap-2 text-xs font-semibold text-slate-300">
                        <MapPin size={14} /> Full Address
                      </span>
                      <textarea
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House / Flat no, street, area, city"
                        rows={2}
                        className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-400"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 text-xs font-semibold text-slate-300">Landmark (optional)</span>
                      <input
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                        placeholder="Nearby landmark"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-400"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 flex items-center gap-2 text-xs font-semibold text-slate-300">
                        <StickyNote size={14} /> Notes (optional)
                      </span>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Describe the issue briefly"
                        rows={2}
                        className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-400"
                      />
                    </label>
                  </div>
                )}

                {error && <p className="mt-3 text-sm font-medium text-rose-400">{error}</p>}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {!success && (
          <div className="flex items-center gap-3 border-t border-white/10 px-5 py-4">
            {step > 1 && (
              <button
                onClick={goBack}
                className="flex items-center gap-1 rounded-full border border-white/15 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <ChevronLeft size={16} /> Back
              </button>
            )}
            {step < totalSteps ? (
              <button
                onClick={goNext}
                className="btn-gold ml-auto flex items-center gap-1 rounded-full px-6 py-3 text-sm font-bold transition hover:brightness-105"
              >
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn-gold ml-auto flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition hover:brightness-105 disabled:opacity-60"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
                {submitting ? "Booking..." : "Confirm Booking"}
              </button>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
