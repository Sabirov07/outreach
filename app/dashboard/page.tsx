import { getLeads } from "@/app/actions/leads";
import { LeadsTable } from "@/components/leads/leads-table";
import { StatsCards } from "@/components/dashboard/stats-cards";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const leads = await getLeads();

  return (
    <div className="flex h-full flex-col">
      {/* Compact Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800/50 bg-zinc-950/50">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold text-white">Leads</h1>
          <span className="px-2 py-0.5 text-xs font-medium bg-zinc-800 rounded-full text-zinc-400">
            {leads?.length || 0}
          </span>
        </div>
      </div>
      
      {/* Stats */}
      <StatsCards leads={leads || []} />
      
      {/* Table */}
      <div className="flex-1 overflow-hidden">
        <LeadsTable initialLeads={leads || []} />
      </div>
    </div>
  );
}
