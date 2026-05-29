import { getLeads } from "@/app/actions/leads";
import { LeadsTable } from "@/components/leads/leads-table";
import { DebugMeasure } from "@/components/_debug-measure";
import { Bell, HelpCircle, Search } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const leads = await getLeads();

  return (
    <div className="flex h-full flex-col bg-[#f6f7f9]">
      <DebugMeasure />
      {/* Top bar */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-4 px-6">
        <h1 className="text-xl font-bold text-slate-900">Leads</h1>

        <div className="flex items-center gap-2">
          <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-slate-600 hover:shadow-sm transition-all">
            <Search className="h-[18px] w-[18px]" />
          </button>
          <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-slate-600 hover:shadow-sm transition-all">
            <HelpCircle className="h-[18px] w-[18px]" />
          </button>
          <button className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-slate-600 hover:shadow-sm transition-all">
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-[#f6f7f9]" />
          </button>
        </div>
      </header>

      {/* Tabs + table card */}
      <div className="min-w-0 flex-1 overflow-hidden">
        <LeadsTable initialLeads={leads || []} />
      </div>
    </div>
  );
}
