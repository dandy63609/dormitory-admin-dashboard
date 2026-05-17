"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut, Zap } from "lucide-react";

const sidebarItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Bulanan Listrik", href: "/listrik", icon: Zap },
];

export function Sidebar() {
  const pathname = usePathname();

  if (pathname === "/login") return null;

  return (
    <aside className="w-full border-b border-border bg-sidebar p-4 sm:p-6 md:w-sidebar md:border-b-0 md:border-r">
      <h1 className="mb-4 text-lg font-semibold text-slate-900 md:mb-8">Kos Martinos OS</h1>
      <nav aria-label="Navigasi utama">
        <ul className="flex flex-wrap gap-2 md:block md:space-y-2">
          {sidebarItems.map((item) => {
            const aktif = pathname === item.href;
            const Icon = item.icon;
            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={`block w-full rounded-md px-4 py-2.5 text-left text-sm font-medium transition ${
                    aktif
                      ? "bg-primary-100 text-primary-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
          <li>
            <form action="/logout" method="POST">
              <button
                type="submit"
                className="block w-full rounded-md px-4 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <span className="inline-flex items-center gap-2">
                  <LogOut className="h-4 w-4" />
                  Keluar
                </span>
              </button>
            </form>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
