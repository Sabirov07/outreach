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
      return "bg-zinc-700 text-zinc-300";
    case "READY":
      return "bg-blue-900/60 text-blue-300";
    case "CONTACTED":
      return "bg-yellow-900/60 text-yellow-300";
    case "REPLIED":
      return "bg-green-900/60 text-green-300";
    case "CLIENT":
      return "bg-purple-900/60 text-purple-300";
    default:
      return "bg-zinc-700 text-zinc-300";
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
      return "bg-red-900/60 text-red-300";
    case "OLD":
      return "bg-orange-900/60 text-orange-300";
    case "BAD":
      return "bg-yellow-900/60 text-yellow-300";
    case "GOOD":
      return "bg-green-900/60 text-green-300";
    default:
      return "bg-zinc-700 text-zinc-400";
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
