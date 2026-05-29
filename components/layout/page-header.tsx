import * as React from "react";

/**
 * Unified page header used across every screen so titles, spacing and
 * height stay consistent app-wide.
 *
 * - `title` / `subtitle`: stacked label on the left
 * - `badge`: optional element rendered next to the title (e.g. a count pill)
 * - `children`: right-aligned action slot (buttons, filters, etc.)
 */
export function PageHeader({
  title,
  subtitle,
  badge,
  children,
}: {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-zinc-800/60 bg-zinc-950/60 px-5 backdrop-blur-sm">
      <div className="flex min-w-0 items-center gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold leading-tight text-white">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-xs leading-tight text-zinc-500">
              {subtitle}
            </p>
          )}
        </div>
        {badge}
      </div>
      {children && (
        <div className="flex shrink-0 items-center gap-2">{children}</div>
      )}
    </header>
  );
}

/** Small rounded count pill for use in the header `badge` slot. */
export function CountBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-zinc-800/80 px-2.5 py-0.5 text-xs font-semibold text-zinc-300 ring-1 ring-inset ring-zinc-700/50">
      {children}
    </span>
  );
}
