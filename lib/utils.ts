import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null): string {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "NEW":
      return "bg-zinc-800/80 text-zinc-400 border-zinc-700/60";
    case "READY":
      return "bg-blue-950/60 text-blue-400 border-blue-800/40";
    case "CONTACTED":
      return "bg-amber-950/60 text-amber-400 border-amber-800/40";
    case "REPLIED":
      return "bg-emerald-950/60 text-emerald-400 border-emerald-800/40";
    case "CLIENT":
      return "bg-violet-950/60 text-violet-400 border-violet-800/40";
    default:
      return "bg-zinc-800/80 text-zinc-400 border-zinc-700/60";
  }
}

export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    NEW: "Nowy",
    READY: "Gotowy",
    CONTACTED: "Skontaktowany",
    REPLIED: "Odpowiedział",
    CLIENT: "Klient",
  };
  return map[status] || status;
}

export function getQualityColor(quality: string): string {
  switch (quality) {
    case "NO_WEBSITE":
      return "bg-red-950/60 text-red-400 border-red-900/40";
    case "OLD":
      return "bg-orange-950/60 text-orange-400 border-orange-900/40";
    case "BAD":
      return "bg-amber-950/60 text-amber-400 border-amber-900/40";
    case "GOOD":
      return "bg-emerald-950/60 text-emerald-400 border-emerald-900/40";
    default:
      return "bg-zinc-800/60 text-zinc-500 border-zinc-700/40";
  }
}

export function getQualityLabel(quality: string): string {
  const map: Record<string, string> = {
    NO_WEBSITE: "Brak strony",
    OLD: "Stara",
    BAD: "Słaba",
    GOOD: "Dobra",
    UNKNOWN: "Nieznana",
  };
  return map[quality] || quality;
}

export function getPriorityColor(priority: string): string {
  switch (priority) {
    case "HIGH":
      return "text-red-400";
    case "MEDIUM":
      return "text-yellow-400";
    case "LOW":
      return "text-zinc-500";
    default:
      return "text-zinc-500";
  }
}

export function needsFollowUp(lead: {
  status: string;
  lastContacted: Date | null;
  followUps?: { sentAt: Date | null }[];
}): boolean {
  if (lead.status !== "CONTACTED") return false;
  if (!lead.lastContacted) return false;

  const daysSince =
    (Date.now() - new Date(lead.lastContacted).getTime()) /
    (1000 * 60 * 60 * 24);
  const followUpCount = lead.followUps?.filter((f) => f.sentAt).length || 0;

  if (followUpCount === 0 && daysSince >= 3) return true;
  if (followUpCount === 1 && daysSince >= 7) return true;

  return false;
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* ------------------------------------------------------------------ *
 * Light-theme helpers (Nexus-style list view)
 * ------------------------------------------------------------------ */

/** Initials from a company / person name, e.g. "Code Sphere" -> "CS". */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_PALETTE = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-cyan-100 text-cyan-700",
  "bg-indigo-100 text-indigo-700",
  "bg-orange-100 text-orange-700",
];

const AVATAR_SOLID = [
  "bg-blue-500",
  "bg-emerald-500",
  "bg-violet-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-600",
  "bg-indigo-500",
  "bg-orange-500",
  "bg-teal-500",
  "bg-slate-800",
  "bg-fuchsia-500",
  "bg-lime-600",
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/** Deterministic pastel avatar color (light bg + dark text). */
export function avatarColorFromString(str: string): string {
  return AVATAR_PALETTE[hashString(str) % AVATAR_PALETTE.length];
}

/** Deterministic solid avatar color (saturated bg, white glyph) — square logos. */
export function avatarSolidFromString(str: string): string {
  return AVATAR_SOLID[hashString(str) % AVATAR_SOLID.length];
}

/** "about 2 hours ago" / "2 days ago" / "1 month ago" style relative time. */
export function formatRelative(date: Date | string | null): string {
  if (!date) return "—";
  const then = new Date(date).getTime();
  const diff = Date.now() - then;
  const mins = Math.round(diff / 60000);
  const hours = Math.round(diff / 3600000);
  const days = Math.round(diff / 86400000);

  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  if (hours < 24) return `about ${hours} hour${hours === 1 ? "" : "s"} ago`;
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.round(days / 365);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

/** Soft filled status pill for the light list view (Nexus-style). */
export function getStatusPillLight(status: string): string {
  switch (status) {
    case "NEW":
      return "bg-slate-100 text-slate-600";
    case "READY":
      return "bg-blue-100 text-blue-700";
    case "CONTACTED":
      return "bg-amber-100 text-amber-700";
    case "REPLIED":
      return "bg-green-100 text-green-700";
    case "CLIENT":
      return "bg-violet-100 text-violet-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

/** Neutral "range"-style pill (employee range column equivalent). */
export function getQualityPillLight(quality: string): string {
  switch (quality) {
    case "NO_WEBSITE":
      return "bg-rose-50 text-rose-600";
    case "OLD":
      return "bg-orange-50 text-orange-600";
    case "BAD":
      return "bg-amber-50 text-amber-600";
    case "GOOD":
      return "bg-emerald-50 text-emerald-600";
    default:
      return "bg-slate-100 text-slate-500";
  }
}
