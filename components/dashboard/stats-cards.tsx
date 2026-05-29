"use client";

import { Users, Mail, Star, TrendingUp, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

type Lead = {
  id: string;
  status: string;
  priority: string;
  emails: { id: string; sentAt: Date }[];
};

export function StatsCards({ leads }: { leads: Lead[] }) {
  const total = leads.length;
  const newLeads = leads.filter(l => l.status === "NEW").length;
  const ready = leads.filter(l => l.status === "READY").length;
  const contacted = leads.filter(l => l.status === "CONTACTED" || l.status === "REPLIED").length;
  const clients = leads.filter(l => l.status === "CLIENT").length;
  const emailsSent = leads.reduce((acc, l) => acc + (l.emails?.length || 0), 0);

  const stats = [
    { 
      label: "Total", 
      value: total, 
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
    },
    { 
      label: "New", 
      value: newLeads, 
      icon: Star,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
    },
    { 
      label: "Ready", 
      value: ready, 
      icon: Clock,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
      border: "border-cyan-500/20",
    },
    { 
      label: "Contacted", 
      value: contacted, 
      icon: Mail,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      border: "border-purple-500/20",
    },
    { 
      label: "Clients", 
      value: clients, 
      icon: TrendingUp,
      color: "text-green-400",
      bg: "bg-green-500/10",
      border: "border-green-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-5 gap-4 px-6 py-5 border-b border-zinc-800/50 bg-zinc-900/30">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={cn(
            "group flex items-center gap-3.5 px-5 py-4 rounded-2xl border backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-zinc-900/40",
            stat.bg, stat.border
          )}
        >
          <div className={cn("p-2.5 rounded-xl bg-zinc-900/50 transition-transform group-hover:scale-105", stat.color)}>
            <stat.icon className="h-5 w-5" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wide">{stat.label}</span>
            <span className="text-2xl font-bold text-white tabular-nums leading-none">{stat.value}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
