import { PageHeader } from "@/components/layout/page-header";
import { Database, Cloud, Sparkles, Mail, MapPin, Keyboard, Shield } from "lucide-react";

const API_KEYS = [
  { key: "DATABASE_URL", label: "Database", desc: "PostgreSQL connection", icon: Database },
  { key: "SUPABASE_URL", label: "Supabase", desc: "Storage & auth", icon: Cloud },
  { key: "OPENAI_API_KEY", label: "OpenAI", desc: "Email generation", icon: Sparkles },
  { key: "RESEND_API_KEY", label: "Resend", desc: "Email delivery", icon: Mail },
  { key: "GOOGLE_PLACES", label: "Google Places", desc: "Company discovery", icon: MapPin },
  { key: "OUTREACH_AUTH_LOGIN", label: "App login", desc: "Production sign-in login", icon: Shield },
  { key: "OUTREACH_AUTH_PASSWORD", label: "App password", desc: "Production sign-in password", icon: Shield },
  { key: "OUTREACH_AUTH_SECRET", label: "Session secret", desc: "Optional cookie signing secret", icon: Shield },
];

const SHORTCUTS = [
  { key: "N", action: "New lead" },
  { key: "E", action: "Compose email" },
  { key: "Esc", action: "Close panel / dialog" },
];

export default function SettingsPage() {
  return (
    <div className="flex h-full flex-col bg-[#f6f7f9]">
      <PageHeader title="Settings" subtitle="API keys & configuration" />

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-2xl space-y-8">
          {/* API Keys */}
          <section>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Integrations
            </h2>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {API_KEYS.map((item, i) => (
                <div
                  key={item.key}
                  className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50 ${
                    i !== 0 ? "border-t border-slate-100" : ""
                  }`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-800">{item.label}</p>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </div>
                  <kbd className="shrink-0 rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-500">
                    {item.key}
                  </kbd>
                </div>
              ))}
            </div>
            <p className="mt-2 px-1 text-xs text-slate-400">
              Configure these in your <code className="text-slate-500">.env</code> file.
            </p>
          </section>

          {/* Shortcuts */}
          <section>
            <h2 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Keyboard className="h-3.5 w-3.5" />
              Keyboard Shortcuts
            </h2>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {SHORTCUTS.map((s, i) => (
                <div
                  key={s.key}
                  className={`flex items-center justify-between px-4 py-2.5 ${
                    i !== 0 ? "border-t border-slate-100" : ""
                  }`}
                >
                  <span className="text-sm text-slate-700">{s.action}</span>
                  <kbd>{s.key}</kbd>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
