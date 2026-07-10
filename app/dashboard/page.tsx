import { getLeads } from "@/app/actions/leads";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DatabaseErrorState } from "@/components/layout/database-error-state";
import { LeadsTable } from "@/components/leads/leads-table";
import {
  getPrismaConnectionHint,
  isPrismaConnectionError,
} from "@/lib/prisma-errors";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const result = await getLeads().then(
    (leads) => ({ leads, hint: null }),
    (error) => {
      if (!isPrismaConnectionError(error)) throw error;
      return { leads: [], hint: getPrismaConnectionHint(error) };
    }
  );

  return (
    <div className="flex h-full flex-col bg-[#f6f7f9]">
      <DashboardHeader />

      {/* Tabs + table card */}
      <div className="min-w-0 flex-1 overflow-hidden">
        {result.hint ? (
          <DatabaseErrorState hint={result.hint} />
        ) : (
          <LeadsTable initialLeads={result.leads} />
        )}
      </div>
    </div>
  );
}
