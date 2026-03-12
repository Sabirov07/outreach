import { getTemplates, seedDefaultTemplates } from "@/app/actions/templates";
import { TemplatesClient } from "@/components/templates/templates-client";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  await seedDefaultTemplates();
  const templates = await getTemplates();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <div>
          <h1 className="text-sm font-semibold text-white">Email Templates</h1>
          <p className="text-xs text-zinc-500">
            Manage outreach & follow-up templates
          </p>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <TemplatesClient initialTemplates={templates} />
      </div>
    </div>
  );
}
