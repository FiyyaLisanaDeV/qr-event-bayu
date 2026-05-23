import Link from "next/link";
import type { ReactNode } from "react";
import type { SessionUser } from "@/lib/auth";
import { LogoutButton } from "@/components/layout/logout-button";
import { OnlineStatus } from "@/components/layout/online-status";

type AppShellProps = {
  user: SessionUser;
  children: ReactNode;
};

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
  },
  {
    href: "/events",
    label: "Events",
  },
  {
    href: "/events",
    label: "Reports",
  },
  {
    href: "/events",
    label: "Souvenirs",
  },
];

export function AppShell({ user, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-5 md:block">
          <Link href="/dashboard" className="block">
            <span className="text-lg font-semibold tracking-tight">
              EventPass QR
            </span>
            <span className="mt-1 block text-xs text-slate-500">
              Offline-ready check-in
            </span>
          </Link>
          <nav className="mt-8 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:px-6">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <Link
                  href="/dashboard"
                  className="text-sm font-semibold md:hidden"
                >
                  EventPass QR
                </Link>
                <p className="hidden text-sm font-medium text-slate-900 md:block">
                  {user.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{user.role}</p>
              </div>
              <div className="flex items-center gap-2">
                <OnlineStatus />
                <Link
                  href="/events"
                  className="inline-flex h-9 items-center justify-center rounded-md bg-slate-950 px-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Events
                </Link>
                <LogoutButton />
              </div>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
