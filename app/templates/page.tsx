import { getTemplates, seedDefaultTemplates } from "@/app/actions/templates";
import { TemplatesClient } from "@/components/templates/templates-client";
import { PageHeader } from "@/components/layout/page-header";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  await seedDefaultTemplates();
  const templates = await getTemplates();

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Templates" subtitle="Manage outreach templates" />

      <div className="flex-1 overflow-hidden">
        <TemplatesClient initialTemplates={templates} />
      </div>
    </div>
  );
}
