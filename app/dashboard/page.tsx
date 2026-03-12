import { getLeads } from "@/app/actions/leads";
import { LeadsTable } from "@/components/leads/leads-table";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const leads = await getLeads();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <div>
          <h1 className="text-sm font-semibold text-white">Leads</h1>
          <p className="text-xs text-zinc-500">Manage your outreach pipeline</p>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <LeadsTable initialLeads={leads as Parameters<typeof LeadsTable>[0]["initialLeads"]} />
      </div>
    </div>
  );
}
