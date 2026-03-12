import { getLeadsForPipeline } from "@/app/actions/leads";
import { KanbanBoard } from "@/components/pipeline/kanban-board";

export const dynamic = "force-dynamic";

export default async function PipelinePage() {
  const leads = await getLeadsForPipeline();

  return (
    <div className="flex h-full flex-col">
      {/* Compact Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800/50 bg-zinc-950/50">
        <div className="flex items-center gap-3">
          <h1 className="text-base font-semibold text-white">Pipeline</h1>
          <span className="text-xs text-zinc-500">Drag & drop to update</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-hidden">
        <KanbanBoard initialLeads={leads} />
      </div>
    </div>
  );
}
