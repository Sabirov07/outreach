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
