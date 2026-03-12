import { getTemplates, seedDefaultTemplates } from "@/app/actions/templates";
import { TemplatesClient } from "@/components/templates/templates-client";

export const dynamic = "force-dynamic";

const MOCK_TEMPLATES = [
  { id: "1", name: "Initial Outreach", subject: "Quick question about {{company}}", body: "Hi {{name}},\n\nI noticed {{company}} could benefit from a better online presence.\n\nWould you be open to a quick chat?\n\nBest,\n{{sender}}", category: "outreach", createdAt: new Date() },
  { id: "2", name: "Follow Up", subject: "Following up on my previous email", body: "Hi {{name}},\n\nJust wanted to follow up on my last email.\n\nLet me know if you're interested.\n\nBest,\n{{sender}}", category: "follow-up", createdAt: new Date() },
];

export default async function TemplatesPage() {
  let templates;
  
  try {
    await seedDefaultTemplates();
    templates = await getTemplates();
  } catch (e) {
    templates = MOCK_TEMPLATES;
  }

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
