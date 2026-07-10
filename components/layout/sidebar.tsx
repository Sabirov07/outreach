"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Kanban,
  Search,
  FileText,
  Settings,
  HelpCircle,
  LogIn,
  LogOut,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/app/login/actions";

const sections = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Leads", icon: LayoutDashboard },
      { href: "/pipeline", label: "Pipeline", icon: Kanban },
    ],
  },
  {
    label: "Tools",
    items: [
      { href: "/discovery", label: "Discovery", icon: Search },
      { href: "/templates", label: "Templates", icon: FileText },
    ],
  },
];

const bottomNav = [
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/help", label: "Help & Support", icon: HelpCircle },
];

export function Sidebar({ isAuthenticated }: { isAuthenticated: boolean }) {
  const pathname = usePathname();

  if (pathname.startsWith("/login")) {
    return null;
  }

  const NavLink = ({ href, label, icon: Icon, noActive }: { href: string; label: string; icon: typeof Zap; noActive?: boolean }) => {
    const active = !noActive && (pathname === href || pathname.startsWith(href + "/"));
    return (
      <Link
        href={href}
        className={cn(
          "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          active
            ? "bg-white/[0.08] text-white"
            : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
        )}
      >
        {active && <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-emerald-400" />}
        <Icon className={cn("h-[18px] w-[18px]", active ? "text-emerald-400" : "")} />
        {label}
      </Link>
    );
  };

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col bg-[#1b1f31] border-r border-white/5">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
          <Zap className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">Outreach</h1>
          <p className="text-[10px] text-zinc-500">Sales Platform</p>
        </div>
      </div>

      {/* Sections */}
      <nav className="flex-1 flex flex-col gap-5 px-3 py-2 overflow-y-auto no-scrollbar">
        {sections.map((section) => (
          <div key={section.label} className="flex flex-col gap-1">
            <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
              {section.label}
            </p>
            {section.items.map((item) => (
              <NavLink key={item.label} {...item} />
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom nav */}
      <div className="flex flex-col gap-1 px-3 py-2 border-t border-white/5">
        {bottomNav.map((item) => (
          <NavLink key={item.label} {...item} />
        ))}
      </div>

      {/* User profile */}
      <div className="flex items-center gap-3 border-t border-white/5 px-4 py-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-sm font-semibold text-white">
          {isAuthenticated ? "S" : "G"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-zinc-200">
            {isAuthenticated ? "Shax" : "Guest"}
          </p>
          <p className="truncate text-[11px] text-zinc-500">
            {isAuthenticated ? "dev.sabirov@gmail.com" : "Read-only access"}
          </p>
        </div>
        {isAuthenticated ? (
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/5 hover:text-zinc-200"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <Link
            href="/login"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/5 hover:text-zinc-200"
            title="Sign in"
          >
            <LogIn className="h-4 w-4" />
          </Link>
        )}
      </div>
    </aside>
  );
}
