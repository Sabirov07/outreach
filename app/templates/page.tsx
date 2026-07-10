import { getTemplates, seedDefaultTemplates } from "@/app/actions/templates";
import { TemplatesClient } from "@/components/templates/templates-client";
import { DatabaseErrorState } from "@/components/layout/database-error-state";
import { PageHeader } from "@/components/layout/page-header";
import {
  getPrismaConnectionHint,
  isPrismaConnectionError,
} from "@/lib/prisma-errors";
import { getIsAuthenticated } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const isAuthenticated = await getIsAuthenticated();
  const result = await (isAuthenticated ? seedDefaultTemplates() : Promise.resolve())
    .then(() => getTemplates())
    .then(
      (templates) => ({ templates, hint: null }),
      (error) => {
        if (!isPrismaConnectionError(error)) throw error;
        return { templates: [], hint: getPrismaConnectionHint(error) };
      }
    );

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Templates" subtitle="Manage outreach templates" />

      <div className="flex-1 overflow-hidden">
        {result.hint ? (
          <DatabaseErrorState hint={result.hint} />
        ) : (
          <TemplatesClient initialTemplates={result.templates} />
        )}
      </div>
    </div>
  );
}
