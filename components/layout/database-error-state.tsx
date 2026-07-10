import { AlertTriangle, Database, Settings } from "lucide-react";
import Link from "next/link";

export function DatabaseErrorState({ hint }: { hint: string }) {
  return (
    <div className="flex h-full min-h-0 items-center justify-center bg-[#f6f7f9] p-6">
      <div className="w-full max-w-xl rounded-lg border border-amber-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Database className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900">
              Database connection unavailable
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {hint}
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          <div className="flex gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              After updating the database values, stop and start the dev server
              so Prisma picks up the new connection.
            </p>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <Link
            href="/settings"
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-emerald-600"
          >
            <Settings className="h-4 w-4" />
            Open settings
          </Link>
        </div>
      </div>
    </div>
  );
}
