import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken, AUTH_COOKIE } from "@/lib/auth";
import AdminSidebar from "@/components/admin/Sidebar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const store = await cookies();
  const token = store.get(AUTH_COOKIE)?.value;
  if (!token || !verifyToken(token)) redirect("/admin/login");

  return (
    <div className="flex min-h-screen bg-paper">
      <AdminSidebar />
      <div className="min-w-0 flex-1 lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
