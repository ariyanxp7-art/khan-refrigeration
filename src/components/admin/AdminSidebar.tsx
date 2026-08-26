"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Boxes,
  Clock3,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: ClipboardList },
  { href: "/admin/categories", label: "Categories & Pricing", icon: Boxes },
  { href: "/admin/timeslots", label: "Time Slots", icon: Clock3 },
  { href: "/admin/technicians", label: "Technician Numbers", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminSidebar({ username }: { username: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const NavLinks = (
    <nav className="flex flex-1 flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
              active ? "bg-amber-400/15 text-amber-300" : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <item.icon size={18} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <div className="flex items-center justify-between border-b border-white/10 bg-[#04101f] px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-sky-400 to-cyan-600 text-sm font-black">K</div>
          <p className="text-sm font-extrabold">Khan Admin</p>
        </div>
        <button onClick={() => setOpen((v) => !v)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/15">
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="border-b border-white/10 bg-[#04101f] px-4 py-4 lg:hidden">
          {NavLinks}
          <div className="mt-3 border-t border-white/10 pt-3">
            <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5">
              <ExternalLink size={18} /> View Website
            </Link>
            <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-rose-400 hover:bg-white/5">
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
      )}

      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-white/10 bg-[#04101f] px-4 py-6 lg:flex">
        <div className="mb-8 flex items-center gap-2.5 px-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-400 to-cyan-600 font-black shadow-lg">K</div>
          <div>
            <p className="text-sm font-extrabold leading-tight">Khan Refrigeration</p>
            <p className="text-xs text-slate-400">Admin Panel</p>
          </div>
        </div>
        {NavLinks}
        <div className="mt-auto flex flex-col gap-1 border-t border-white/10 pt-4">
          <p className="px-4 pb-2 text-xs text-slate-500">Signed in as <span className="text-slate-300">{username}</span></p>
          <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5">
            <ExternalLink size={18} /> View Website
          </Link>
          <button onClick={handleLogout} className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-rose-400 hover:bg-white/5">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
