"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "@/components/Logo";

const NAV = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: "M4 13H10V4H4V13ZM4 20H10V15H4V20ZM12 20H20V11H12V20ZM12 4V9H20V4H12Z",
  },
  {
    label: "Posts",
    href: "/admin/posts",
    icon: "M5 4H19C19.6 4 20 4.4 20 5V19C20 19.6 19.6 20 19 20H5C4.4 20 4 19.6 4 19V5C4 4.4 4.4 4 5 4ZM7 8H17M7 12H17M7 16H13",
  },
  {
    label: "New Post",
    href: "/admin/posts/new",
    icon: "M12 5V19M5 12H19",
  },
  {
    label: "RSS Import",
    href: "/admin/rss",
    icon: "M5 19C5.55 19 6 18.55 6 18C6 17.45 5.55 17 5 17C4.45 17 4 17.45 4 18C4 18.55 4.45 19 5 19ZM4 11C7.9 11 11 14.1 11 18H13C13 13 9 9 4 9V11ZM4 5C11.2 5 17 10.8 17 18H19C19 9.7 12.3 3 4 3V5Z",
  },
  {
    label: "Subscribers",
    href: "/admin/subscribers",
    icon: "M16 11C17.66 11 19 9.66 19 8C19 6.34 17.66 5 16 5C14.34 5 13 6.34 13 8C13 9.66 14.34 11 16 11ZM8 11C9.66 11 11 9.66 11 8C11 6.34 9.66 5 8 5C6.34 5 5 6.34 5 8C5 9.66 6.34 11 8 11ZM8 13C5.67 13 1 14.17 1 16.5V19H15V16.5C15 14.17 10.33 13 8 13ZM16 13C15.71 13 15.38 13 15.03 13.05C16.19 13.89 17 15 17 16.5V19H23V16.5C23 14.17 18.33 13 16 13Z",
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const linkCls = (href) => {
    const active =
      href === "/admin"
        ? pathname === "/admin"
        : href === "/admin/posts"
          ? pathname.startsWith("/admin/posts") && pathname !== "/admin/posts/new"
          : pathname === href || pathname.startsWith(href + "/");
    return `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
      active ? "bg-leaf-500 text-forest-950" : "text-paper/70 hover:bg-white/8 hover:text-paper"
    }`;
  };

  const nav = (
    <>
      <div className="px-2">
        <Logo dark />
      </div>
      <nav className="mt-10 space-y-1.5">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className={linkCls(item.href)} onClick={() => setOpen(false)}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
              <path d={item.icon} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto space-y-1.5">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-paper/70 transition hover:bg-white/8 hover:text-paper"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
            <path d="M3 11L12 3L21 11M5 9.5V20H10V14H14V20H19V9.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          View site
        </Link>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-ember transition hover:bg-ember/10"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
            <path d="M15 12H4M4 12L8 8M4 12L8 16M12 4H18C18.55 4 19 4.45 19 5V19C19 19.55 18.55 20 18 20H12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-forest-950 px-4 py-3 lg:hidden">
        <Logo dark />
        <button
          onClick={() => setOpen(!open)}
          className="grid h-10 w-10 place-items-center rounded-full text-paper hover:bg-white/10"
          aria-label="Toggle admin menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M4 7H20M4 12H20M4 17H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-forest-950/60" onClick={() => setOpen(false)} aria-label="Close" />
          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col bg-forest-950 p-6 pt-20">{nav}</aside>
        </div>
      )}
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-forest-950 p-6 lg:flex">{nav}</aside>
      {/* Mobile spacer */}
      <div className="h-16 lg:hidden" />
    </>
  );
}
