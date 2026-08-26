import type { ReactNode } from "react";
import { getAdminSession } from "@/lib/auth";
import AdminSidebar from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const session = await getAdminSession();

  return (
    <div className="flex min-h-screen flex-col bg-[#071a2f] text-white lg:flex-row">
      <AdminSidebar username={session?.username ?? "admin"} />
      <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
    </div>
  );
}
