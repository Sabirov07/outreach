import { getLeads } from "@/app/actions/leads";
import { LeadsTable } from "@/components/leads/leads-table";
import { Bell, HelpCircle, Search } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const leads = await getLeads();

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-zinc-200 px-6">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-zinc-900">Leads</h1>
          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-500">
            {leads?.length || 0}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-colors">
            <Search className="h-4 w-4" />
          </button>
          <button className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-colors">
            <HelpCircle className="h-4 w-4" />
          </button>
          <button className="relative rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-colors">
            <Bell className="h-4 w-4" />
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-white" />
          </button>
          <div className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-xs font-semibold text-white">
            A
          </div>
        </div>
      </header>

      {/* Table (with tabs + toolbar inside) */}
      <div className="flex-1 overflow-hidden">
        <LeadsTable initialLeads={leads || []} />
      </div>
    </div>
  );
}
