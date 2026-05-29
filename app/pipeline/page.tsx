import { getLeadsForPipeline } from "@/app/actions/leads";
import { KanbanBoard } from "@/components/pipeline/kanban-board";
import { PageHeader } from "@/components/layout/page-header";

export const dynamic = "force-dynamic";

export default async function PipelinePage() {
  const leads = await getLeadsForPipeline();

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Pipeline" subtitle="Drag & drop to update stage" />

      <div className="flex-1 overflow-hidden">
        <KanbanBoard initialLeads={leads} />
      </div>
    </div>
  );
}
