"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Phone,
  MessageCircle,
  ShieldCheck,
  Clock3,
  BadgeIndianRupee,
  Star,
  ChevronRight,
  Menu,
  X,
  MapPin,
  Wrench,
} from "lucide-react";
import CategoryIcon from "@/components/CategoryIcon";
import BookingModal from "@/components/BookingModal";
import type { CategoryDTO, TimeSlotDTO } from "@/lib/types";

type Props = {
  categories: CategoryDTO[];
  timeSlots: TimeSlotDTO[];
  businessName: string;
  tagline: string;
  whatsappNumber: string;
  businessHours: string;
};

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function HomeClient({ categories, timeSlots, businessName, tagline, whatsappNumber, businessHours }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [initialCategoryId, setInitialCategoryId] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const cleanNumber = whatsappNumber.replace(/\D/g, "").slice(-10);
  const waLink = `https://wa.me/91${cleanNumber}?text=${encodeURIComponent("Hi Khan Refrigeration, I need help with a service booking.")}`;
  const telLink = `tel:+91${cleanNumber}`;

  function openBooking(categoryId: number | null = null) {
    setInitialCategoryId(categoryId);
    setModalOpen(true);
    setMenuOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#04101f] text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#04101f]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-400 to-cyan-600 shadow-lg shadow-sky-500/30">
              <span className="text-lg font-black text-white">K</span>
            </div>
            <div>
              <p className="text-sm font-extrabold leading-tight tracking-tight sm:text-base">{businessName}</p>
              <p className="hidden text-[11px] text-slate-400 sm:block">{tagline}</p>
            </div>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-200 md:flex">
            <a href="#services" className="transition hover:text-amber-300">Services</a>
            <a href="#how-it-works" className="transition hover:text-amber-300">How it works</a>
            <a href="#why-us" className="transition hover:text-amber-300">Why us</a>
            <a href="#reviews" className="transition hover:text-amber-300">Reviews</a>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <a href={telLink} className="flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10">
              <Phone size={15} /> Call
            </a>
            <button onClick={() => openBooking(null)} className="btn-gold flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold transition hover:brightness-105">
              Book Now
            </button>
          </div>

          <button className="grid h-10 w-10 place-items-center rounded-lg border border-white/15 text-white md:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Menu">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-white/10 bg-[#04101f] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-semibold text-slate-200">
              <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
              <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
              <a href="#why-us" onClick={() => setMenuOpen(false)}>Why us</a>
              <a href="#reviews" onClick={() => setMenuOpen(false)}>Reviews</a>
              <div className="mt-2 flex gap-2">
                <a href={telLink} className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold">
                  <Phone size={15} /> Call
                </a>
                <button onClick={() => openBooking(null)} className="btn-gold flex-1 rounded-full px-4 py-2.5 text-sm font-bold">
                  Book Now
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="aurora-bg relative overflow-hidden px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16">
        <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 top-40 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />

        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Star size={13} fill="currentColor" /> Trusted Local Technicians
            </span>
            <h1 className="mt-5 text-[2.25rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              Home Appliance Repairs, <span className="gold-gradient-text">Done Right</span> — On Time, Every Time
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {businessName} brings certified technicians for AC repair &amp; gas charging, microwave repair, geyser
              service and complete pest control — booked in minutes, confirmed instantly on WhatsApp.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button onClick={() => openBooking(null)} className="btn-gold flex items-center justify-center gap-2 rounded-full px-7 py-4 text-base font-bold transition hover:brightness-105">
                Book a Service <ChevronRight size={18} />
              </button>
              <a href={waLink} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-7 py-4 text-base font-bold text-emerald-300 transition hover:bg-emerald-500/20">
                <MessageCircle size={19} /> Chat on WhatsApp
              </a>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="text-2xl font-extrabold sm:text-3xl">10k+</p>
                <p className="text-xs text-slate-400 sm:text-sm">Jobs completed</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold sm:text-3xl">4.8★</p>
                <p className="text-xs text-slate-400 sm:text-sm">Average rating</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold sm:text-3xl">30 min</p>
                <p className="text-xs text-slate-400 sm:text-sm">Response time</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.85, rotateY: 15 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="perspective-container relative mx-auto w-full max-w-sm"
          >
            <div className="tilt-card glass-panel card-shine relative rounded-[2rem] p-6 shadow-2xl shadow-black/40">
              <div className="tilt-child">
                <div className="mb-4 flex items-center justify-between">
                  <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">● Technicians Online</span>
                  <span className="text-xs text-slate-400">Live</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {categories.slice(0, 4).map((cat, i) => (
                    <motion.div
                      key={cat.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                      className="animate-float flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-5 text-center"
                      style={{ animationDelay: `${i * 0.4}s` }}
                    >
                      <CategoryIcon icon={cat.icon} className="h-7 w-7 text-cyan-300" />
                      <span className="text-[11px] font-semibold leading-tight text-slate-200">{cat.name}</span>
                    </motion.div>
                  ))}
                </div>
                <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white/5 p-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-400/20 text-amber-300">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">100% Verified Technicians</p>
                    <p className="text-[11px] text-slate-400">Background checked &amp; trained</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="relative bg-[#071a2f] px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={fadeUp} className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">Our Services</span>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Pick a category to get started</h2>
            <p className="mt-3 text-slate-400">Transparent pricing. Verified technicians. Same-day service available.</p>
          </motion.div>

          <div className="perspective-container mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                variants={fadeUp}
                custom={i}
                className="tilt-card card-shine glass-panel flex flex-col rounded-3xl p-6 shadow-xl shadow-black/20"
              >
                <div className="tilt-child flex flex-1 flex-col">
                  <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-sky-400/20 to-cyan-500/10 text-cyan-300">
                    <CategoryIcon icon={cat.icon} className="h-7 w-7" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{cat.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{cat.description}</p>

                  <ul className="mt-4 flex flex-1 flex-col gap-1.5">
                    {cat.services.slice(0, 4).map((svc) => (
                      <li key={svc.id} className="flex items-center justify-between text-xs text-slate-300">
                        <span>{svc.name}</span>
                        <span className="font-semibold text-amber-300">₹{svc.price}+</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => openBooking(cat.id)}
                    className="btn-gold mt-5 flex items-center justify-center gap-1.5 rounded-full py-3 text-sm font-bold transition hover:brightness-105"
                  >
                    Book Now <ChevronRight size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-[#04101f] px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">Simple Process</span>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">How it works</h2>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[
              { title: "Choose your service", desc: "Select a category and the exact issue you're facing.", icon: Wrench },
              { title: "Pick date & time", desc: "Choose a convenient date and time slot for the visit.", icon: Clock3 },
              { title: "Get confirmed instantly", desc: "We notify our nearest technician & confirm on WhatsApp.", icon: MessageCircle },
            ].map((step, i) => (
              <motion.div
                key={step.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
                className="relative rounded-3xl border border-white/10 bg-white/5 p-6"
              >
                <div className="absolute -top-4 left-6 grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-sm font-black text-[#1b1204] shadow-lg">
                  {i + 1}
                </div>
                <div className="mb-3 mt-3 grid h-12 w-12 place-items-center rounded-2xl bg-sky-500/15 text-sky-300">
                  <step.icon size={22} />
                </div>
                <h3 className="text-base font-bold text-white">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section id="why-us" className="brand-gradient px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">Why Choose Us</span>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Reliable service, transparent pricing</h2>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: "Verified Technicians", desc: "Every technician is trained, background-checked and insured." },
              { icon: BadgeIndianRupee, title: "Upfront Pricing", desc: "No hidden charges. Know the price before you book." },
              { icon: Clock3, title: "On-Time Service", desc: "We respect your time — technicians arrive within the chosen slot." },
            ].map((f, i) => (
              <motion.div key={f.title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i} className="tilt-card glass-panel rounded-3xl p-7 text-center">
                <div className="tilt-child">
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-400/15 text-amber-300">
                    <f.icon size={26} />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-300">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="bg-[#071a2f] px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">Customer Love</span>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">What our customers say</h2>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[
              { name: "Rohit Sharma", text: "AC gas charging done same day, technician was very professional. Highly recommend Khan Refrigeration!", role: "Andheri, Mumbai" },
              { name: "Priya Verma", text: "Booked geyser service in 2 minutes on the website and got a call within 10 minutes. Excellent service.", role: "Dwarka, Delhi" },
              { name: "Aslam Khan", text: "Pest control team was thorough and pricing was exactly as shown on the site. No surprises.", role: "Kothrud, Pune" },
            ].map((rev, i) => (
              <motion.div key={rev.name} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i} className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <div className="flex gap-1 text-amber-300">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} size={15} fill="currentColor" />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">&ldquo;{rev.text}&rdquo;</p>
                <p className="mt-4 text-sm font-bold text-white">{rev.name}</p>
                <p className="text-xs text-slate-500">{rev.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="px-4 pb-4 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-sky-600 via-cyan-600 to-sky-500 p-8 text-center shadow-2xl sm:flex-row sm:text-left"
        >
          <div>
            <h3 className="text-2xl font-extrabold text-white">Need a technician today?</h3>
            <p className="mt-1 text-sm text-sky-100">Book now and get confirmed on WhatsApp within minutes.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => openBooking(null)} className="btn-gold rounded-full px-6 py-3 text-sm font-bold">
              Book a Service
            </button>
            <a href={waLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-white/15 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/25">
              <MessageCircle size={17} /> WhatsApp
            </a>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="mt-10 border-t border-white/10 bg-[#030c17] px-4 py-12 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-sky-400 to-cyan-600 text-sm font-black">K</div>
              <p className="text-base font-extrabold">{businessName}</p>
            </div>
            <p className="mt-3 text-sm text-slate-400">{tagline}</p>
          </div>
          <div>
            <p className="text-sm font-bold text-white">Contact</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-slate-400">
              <a href={telLink} className="flex items-center gap-2 transition hover:text-amber-300">
                <Phone size={15} /> +91 {cleanNumber}
              </a>
              <a href={waLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 transition hover:text-amber-300">
                <MessageCircle size={15} /> WhatsApp us
              </a>
              <p className="flex items-center gap-2">
                <MapPin size={15} /> Available across your city
              </p>
              <p className="flex items-center gap-2">
                <Clock3 size={15} /> {businessHours}
              </p>
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-white">Services</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-slate-400">
              {categories.map((c) => (
                <button key={c.id} onClick={() => openBooking(c.id)} className="w-fit text-left transition hover:text-amber-300">
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {businessName}. All rights reserved.</p>
          <a href="/admin/login" className="transition hover:text-slate-300">Admin Login</a>
        </div>
      </footer>

      {/* Floating Call + WhatsApp buttons */}
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-3 sm:bottom-8 sm:right-8">
        <a
          href={telLink}
          className="flex items-center gap-2 rounded-full bg-sky-500 px-4 py-3.5 font-bold text-white shadow-2xl shadow-sky-900/50 transition hover:bg-sky-400"
          aria-label="Call us"
        >
          <Phone size={22} />
          <span className="hidden text-sm sm:inline">Call Now</span>
        </a>
        <a
          href={waLink}
          target="_blank"
          rel="noreferrer"
          className="relative flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-3.5 font-bold text-white shadow-2xl shadow-emerald-900/50 transition hover:bg-emerald-400"
          aria-label="Chat on WhatsApp"
        >
          <span className="animate-pulse-slow absolute -inset-0.5 -z-10 rounded-full bg-emerald-400/40" />
          <MessageCircle size={22} />
          <span className="hidden text-sm sm:inline">Chat Now</span>
        </a>
      </div>

      {modalOpen && (
        <BookingModal
          categories={categories}
          timeSlots={timeSlots}
          initialCategoryId={initialCategoryId}
          onClose={() => setModalOpen(false)}
          whatsappNumber={whatsappNumber}
        />
      )}
    </div>
  );
}

