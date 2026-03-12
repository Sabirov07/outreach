export default function SettingsPage() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <div>
          <h1 className="text-sm font-semibold text-white">Settings</h1>
          <p className="text-xs text-zinc-500">API keys & configuration</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl space-y-6">
          {/* API Keys */}
          <section>
            <h2 className="text-sm font-semibold text-zinc-300 mb-3">API Keys</h2>
            <div className="rounded-xl border border-zinc-800 divide-y divide-zinc-800">
              {[
                {
                  key: "DATABASE_URL",
                  label: "Database URL",
                  desc: "PostgreSQL connection string (Supabase)",
                },
                {
                  key: "NEXT_PUBLIC_SUPABASE_URL",
                  label: "Supabase URL",
                  desc: "Your Supabase project URL",
                },
                {
                  key: "NEXT_PUBLIC_SUPABASE_ANON_KEY",
                  label: "Supabase Anon Key",
                  desc: "Public anon key from Supabase",
                },
                {
                  key: "OPENAI_API_KEY",
                  label: "OpenAI API Key",
                  desc: "For AI email generation (sk-...)",
                },
                {
                  key: "RESEND_API_KEY",
                  label: "Resend API Key",
                  desc: "For sending emails (re_...)",
                },
                {
                  key: "RESEND_FROM_EMAIL",
                  label: "From Email",
                  desc: "Sender address (outreach@yourwebpage.eu)",
                },
                {
                  key: "GOOGLE_PLACES_API_KEY",
                  label: "Google Places API Key",
                  desc: "For lead discovery via Google Maps",
                },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm text-zinc-200">{item.label}</p>
                    <p className="text-xs text-zinc-600">{item.desc}</p>
                  </div>
                  <div className="text-xs font-mono text-zinc-600 bg-zinc-900 border border-zinc-800 rounded px-2 py-1">
                    {item.key}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-zinc-600 mt-2">
              Set these in your <code className="text-zinc-400">.env.local</code> file. See{" "}
              <code className="text-zinc-400">.env.example</code> for reference.
            </p>
          </section>

          {/* Database setup */}
          <section>
            <h2 className="text-sm font-semibold text-zinc-300 mb-3">Database Setup</h2>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-2">
              <p className="text-sm text-zinc-400">Run these commands to set up the database:</p>
              <div className="space-y-2">
                {[
                  "npx prisma generate",
                  "npx prisma db push",
                ].map((cmd) => (
                  <div key={cmd} className="flex items-center gap-2 rounded-md bg-zinc-950 border border-zinc-800 px-3 py-2">
                    <span className="text-zinc-600 select-none">$</span>
                    <code className="text-xs text-green-400 font-mono">{cmd}</code>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Keyboard shortcuts */}
          <section>
            <h2 className="text-sm font-semibold text-zinc-300 mb-3">Keyboard Shortcuts</h2>
            <div className="rounded-xl border border-zinc-800 divide-y divide-zinc-800">
              {[
                { key: "N", action: "New lead" },
                { key: "E", action: "Generate / compose email" },
                { key: "⌘ + ↵", action: "Send email" },
                { key: "Esc", action: "Close panel / dialog" },
              ].map((s) => (
                <div key={s.key} className="flex items-center justify-between px-4 py-2.5">
                  <span className="text-sm text-zinc-400">{s.action}</span>
                  <kbd className="text-xs">{s.key}</kbd>
                </div>
              ))}
            </div>
          </section>

          {/* About */}
          <section>
            <h2 className="text-sm font-semibold text-zinc-300 mb-3">About</h2>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
              <p className="text-sm text-zinc-400">
                <strong className="text-zinc-200">YOURWEBPAGE.EU Outreach Platform</strong>
                <br />
                Internal sales tool for finding companies with bad/missing websites and
                sending personalized cold email outreach at scale.
              </p>
              <div className="mt-3 flex gap-3 text-xs text-zinc-600">
                <span>Next.js 14</span>
                <span>·</span>
                <span>Prisma + Supabase</span>
                <span>·</span>
                <span>OpenAI</span>
                <span>·</span>
                <span>Resend</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
