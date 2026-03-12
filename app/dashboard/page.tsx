import { getLeads } from "@/app/actions/leads";
import { LeadsTable } from "@/components/leads/leads-table";
import { StatsCards } from "@/components/dashboard/stats-cards";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const leads = await getLeads();

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-zinc-950 to-zinc-900">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/50 bg-zinc-950/50">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-xl font-bold text-white">Leads</h1>
            <p className="text-xs text-zinc-500">Manage your potential clients</p>
          </div>
          <span className="px-3 py-1 text-xs font-semibold bg-blue-500/20 text-blue-400 rounded-full">
            {leads?.length || 0} total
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
