import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import {
  Database,
  FileText,
  Kanban,
  LifeBuoy,
  Mail,
  Search,
  Settings,
} from "lucide-react";

const helpLinks = [
  {
    href: "/dashboard",
    label: "Manage leads",
    desc: "Search, filter, import, add, email, and update lead records.",
    icon: Database,
  },
  {
    href: "/discovery",
    label: "Find companies",
    desc: "Search Google Maps and save qualified prospects into the lead list.",
    icon: Search,
  },
  {
    href: "/pipeline",
    label: "Move pipeline stages",
    desc: "Drag leads between statuses and track outreach progress.",
    icon: Kanban,
  },
  {
    href: "/templates",
    label: "Edit email templates",
    desc: "Create outreach and follow-up templates used by the composer.",
    icon: FileText,
  },
  {
    href: "/settings",
    label: "Check configuration",
    desc: "Review the environment variables needed for discovery and email.",
    icon: Settings,
  },
];

export default function HelpPage() {
  return (
    <div className="flex h-full flex-col bg-[#f6f7f9]">
      <PageHeader title="Help & Support" subtitle="Quick paths for common tasks" />

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-3xl space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <LifeBuoy className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Need a hand?
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Start with the shortcut cards below. For account, API, or
                  delivery issues, email support from the address configured for
                  this workspace.
                </p>
                <a
                  href="mailto:dev.sabirov@gmail.com?subject=Outreach%20support"
                  className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg bg-emerald-500 px-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-600"
                >
                  <Mail className="h-4 w-4" />
                  Email support
                </a>
              </div>
            </div>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            {helpLinks.map(({ href, label, desc, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Icon className="h-4 w-4 text-emerald-600" />
                  {label}
                </div>
                <p className="mt-2 text-sm leading-5 text-slate-500">{desc}</p>
              </Link>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
