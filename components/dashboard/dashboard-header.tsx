"use client";

import Link from "next/link";
import { Bell, HelpCircle, Search } from "lucide-react";
import { toast } from "sonner";

export function DashboardHeader() {
  const focusSearch = () => {
    window.dispatchEvent(new CustomEvent("leads:focus-search"));
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 px-6">
      <h1 className="text-xl font-bold text-slate-900">Leads</h1>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={focusSearch}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-white hover:text-slate-600 hover:shadow-sm"
          title="Search leads"
          aria-label="Search leads"
        >
          <Search className="h-[18px] w-[18px]" />
        </button>
        <Link
          href="/help"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-white hover:text-slate-600 hover:shadow-sm"
          title="Help and support"
          aria-label="Help and support"
        >
          <HelpCircle className="h-[18px] w-[18px]" />
        </Link>
        <button
          type="button"
          onClick={() => toast.info("No new notifications")}
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-white hover:text-slate-600 hover:shadow-sm"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-[#f6f7f9]" />
        </button>
      </div>
    </header>
  );
}
