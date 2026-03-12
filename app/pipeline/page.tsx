import { getLeadsForPipeline } from "@/app/actions/leads";
import { KanbanBoard } from "@/components/pipeline/kanban-board";

export const dynamic = "force-dynamic";

const MOCK_PIPELINE_LEADS = [
  { id: "1", companyName: "PH Delta", status: "NEW", priority: "HIGH", websiteQuality: "NO_WEBSITE" },
  { id: "2", companyName: "Dick Inter", status: "CONTACTED", priority: "HIGH", websiteQuality: "OLD" },
  { id: "3", companyName: "Kamil Hibner", status: "READY", priority: "MEDIUM", websiteQuality: "NO_WEBSITE" },
  { id: "4", companyName: "Wihub", status: "NEW", priority: "LOW", websiteQuality: "NO_WEBSITE" },
  { id: "5", companyName: "Mika Fresh", status: "REPLIED", priority: "MEDIUM", websiteQuality: "NO_WEBSITE" },
  { id: "6", companyName: "Glas-Pol", status: "CLIENT", priority: "HIGH", websiteQuality: "BAD" },
];

export default async function PipelinePage() {
  let leads;
  
  try {
    leads = await getLeadsForPipeline();
  } catch (e) {
    leads = MOCK_PIPELINE_LEADS;
  }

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
