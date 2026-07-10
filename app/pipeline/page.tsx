import { getLeadsForPipeline } from "@/app/actions/leads";
import { KanbanBoard } from "@/components/pipeline/kanban-board";
import { DatabaseErrorState } from "@/components/layout/database-error-state";
import { PageHeader } from "@/components/layout/page-header";
import {
  getPrismaConnectionHint,
  isPrismaConnectionError,
} from "@/lib/prisma-errors";

export const dynamic = "force-dynamic";

export default async function PipelinePage() {
  const result = await getLeadsForPipeline().then(
    (leads) => ({ leads, hint: null }),
    (error) => {
      if (!isPrismaConnectionError(error)) throw error;
      return { leads: [], hint: getPrismaConnectionHint(error) };
    }
  );

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Pipeline" subtitle="Drag & drop to update stage" />

      <div className="flex-1 overflow-hidden">
        {result.hint ? (
          <DatabaseErrorState hint={result.hint} />
        ) : (
          <KanbanBoard initialLeads={result.leads} />
        )}
      </div>
    </div>
  );
}
