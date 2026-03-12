import { getLeadsForPipeline } from "@/app/actions/leads";
import { KanbanBoard } from "@/components/pipeline/kanban-board";

export const dynamic = "force-dynamic";

export default async function PipelinePage() {
  const leads = await getLeadsForPipeline();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <div>
          <h1 className="text-sm font-semibold text-white">Pipeline</h1>
          <p className="text-xs text-zinc-500">Drag & drop to update lead status</p>
        </div>
        <div className="flex gap-4 text-xs text-zinc-500">
          {["NEW", "READY", "CONTACTED", "REPLIED", "CLIENT"].map((s) => (
            <span key={s}>
              <span className="text-white font-medium">
                {leads.filter((l) => l.status === s).length}
              </span>{" "}
              {s.toLowerCase()}
            </span>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <KanbanBoard initialLeads={leads as Parameters<typeof KanbanBoard>[0]["initialLeads"]} />
      </div>
    </div>
  );
}
