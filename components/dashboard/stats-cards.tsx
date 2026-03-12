"use client";

import { Users, Mail, Star, TrendingUp } from "lucide-react";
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
  const contacted = leads.filter(l => l.status === "CONTACTED" || l.status === "REPLIED").length;
  const clients = leads.filter(l => l.status === "CLIENT").length;
  const emailsSent = leads.reduce((acc, l) => acc + (l.emails?.length || 0), 0);

  const stats = [
    { 
      label: "Total Leads", 
      value: total, 
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    { 
      label: "New", 
      value: newLeads, 
      icon: Star,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
    },
    { 
      label: "Contacted", 
      value: contacted, 
      icon: Mail,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    { 
      label: "Clients", 
      value: clients, 
      icon: TrendingUp,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
    { 
      label: "Emails Sent", 
      value: emailsSent, 
      icon: Mail,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-5 gap-2 px-4 py-2 border-b border-zinc-800/50 bg-zinc-900/30">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-lg",
            stat.bg
          )}
        >
          <stat.icon className={cn("h-4 w-4", stat.color)} />
          <div className="flex flex-col">
            <span className="text-xs text-zinc-500">{stat.label}</span>
            <span className="text-sm font-semibold text-white">{stat.value}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
