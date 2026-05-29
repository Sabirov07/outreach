import { getLeads } from "@/app/actions/leads";
import { LeadsTable } from "@/components/leads/leads-table";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { PageHeader, CountBadge } from "@/components/layout/page-header";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const leads = await getLeads();

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-zinc-950 to-zinc-900">
      <PageHeader
        title="Leads"
        subtitle="Manage your potential clients"
        badge={<CountBadge>{leads?.length || 0} total</CountBadge>}
      />

      {/* Stats */}
      <StatsCards leads={leads || []} />
      
      {/* Table */}
      <div className="flex-1 overflow-hidden">
        <LeadsTable initialLeads={leads || []} />
      </div>
    </div>
  );
}
