"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Kanban, Search, FileText, Settings, Globe2 } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Leads", icon: LayoutDashboard },
  { href: "/pipeline", label: "Pipeline", icon: Kanban },
  { href: "/discovery", label: "Discovery", icon: Search },
  { href: "/templates", label: "Templates", icon: FileText },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-52 shrink-0 flex-col border-r border-zinc-800/80 bg-zinc-950">
      {/* Logo */}
      <div className="flex h-12 items-center gap-2.5 px-4 border-b border-zinc-800/80">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white">
          <Globe2 className="h-3.5 w-3.5 text-zinc-900" />
        </div>
        <div className="flex items-baseline gap-0.5">
          <span className="text-sm font-bold text-white tracking-tight">YOURWEBPAGE</span>
          <span className="text-[10px] font-medium text-zinc-500">.EU</span>
        </div>
      </div>

      {/* Label */}
      <div className="px-4 pt-5 pb-2">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600">Outreach</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 space-y-0.5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-all",
                active
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-zinc-600")} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-zinc-800/80 p-2 mb-1">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-all",
            pathname === "/settings"
              ? "bg-zinc-800 text-white"
              : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200"
          )}
        >
          <Settings className={cn("h-4 w-4 shrink-0", pathname === "/settings" ? "text-white" : "text-zinc-600")} />
          Settings
        </Link>
      </div>
    </aside>
  );
}
