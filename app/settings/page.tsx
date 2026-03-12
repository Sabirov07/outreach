export default function SettingsPage() {
  return (
    <div className="flex h-full flex-col">
      {/* Compact Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800/50 bg-zinc-950/50">
        <div className="flex items-center gap-3">
          <h1 className="text-base font-semibold text-white">Settings</h1>
          <span className="text-xs text-zinc-500">API keys & config</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-xl space-y-4">
          {/* API Keys */}
          <section>
            <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">API Keys</h2>
            <div className="rounded-lg border border-zinc-800 divide-y divide-zinc-800 bg-zinc-900/30">
              {[
                { key: "DATABASE_URL", label: "Database" },
                { key: "SUPABASE_URL", label: "Supabase" },
                { key: "OPENAI_API_KEY", label: "OpenAI" },
                { key: "RESEND_API_KEY", label: "Resend" },
                { key: "GOOGLE_PLACES", label: "Google Places" },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm text-zinc-300">{item.label}</span>
                  <kbd className="text-xs font-mono text-zinc-600 bg-zinc-800 px-2 py-0.5 rounded">{item.key}</kbd>
                </div>
              ))}
            </div>
          </section>

          {/* Shortcuts */}
          <section>
            <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Shortcuts</h2>
            <div className="rounded-lg border border-zinc-800 divide-y divide-zinc-800 bg-zinc-900/30">
              {[
                { key: "N", action: "New lead" },
                { key: "E", action: "Compose email" },
                { key: "Esc", action: "Close" },
              ].map((s) => (
                <div key={s.key} className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm text-zinc-400">{s.action}</span>
                  <kbd className="text-xs">{s.key}</kbd>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
