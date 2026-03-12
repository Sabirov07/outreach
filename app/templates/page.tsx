import { getTemplates, seedDefaultTemplates } from "@/app/actions/templates";
import { TemplatesClient } from "@/components/templates/templates-client";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  await seedDefaultTemplates();
  const templates = await getTemplates();

  return (
    <div className="flex h-full flex-col">
      {/* Compact Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800/50 bg-zinc-950/50">
        <div className="flex items-center gap-3">
          <h1 className="text-base font-semibold text-white">Templates</h1>
          <span className="text-xs text-zinc-500">Manage outreach templates</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-hidden">
        <TemplatesClient initialTemplates={templates} />
      </div>
    </div>
  );
}
