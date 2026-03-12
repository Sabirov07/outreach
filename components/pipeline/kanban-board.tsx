"use client";

import React, { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { updateLeadStatus } from "@/app/actions/leads";
import { cn, getStatusColor, getStatusLabel, getQualityLabel, getQualityColor, formatDate } from "@/lib/utils";
import { Globe, Mail, Clock } from "lucide-react";
import { toast } from "sonner";

type Lead = {
  id: string;
  companyName: string;
  website: string | null;
  websiteQuality: string;
  email: string | null;
  country: string | null;
  status: string;
  priority: string;
  lastContacted: Date | null;
  emails: { id: string }[];
};

const COLUMNS: { id: string; label: string; color: string }[] = [
  { id: "NEW", label: "New", color: "border-zinc-700" },
  { id: "READY", label: "Ready", color: "border-blue-700/60" },
  { id: "CONTACTED", label: "Contacted", color: "border-yellow-700/60" },
  { id: "REPLIED", label: "Replied", color: "border-green-700/60" },
  { id: "CLIENT", label: "Client", color: "border-purple-700/60" },
];

function LeadCard({ lead, isDragging }: { lead: Lead; isDragging?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: lead.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="rounded-lg border border-zinc-800 bg-zinc-900 p-3 cursor-grab active:cursor-grabbing select-none hover:border-zinc-700 transition-colors"
    >
      <p className="text-sm font-medium text-zinc-100 truncate">{lead.companyName}</p>

      <div className="flex flex-wrap gap-1 mt-1.5">
        <span
          className={cn(
            "inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium",
            getQualityColor(lead.websiteQuality)
          )}
        >
          {getQualityLabel(lead.websiteQuality)}
        </span>
        {lead.country && (
          <span className="text-[10px] text-zinc-600">{lead.country}</span>
        )}
      </div>

      <div className="mt-2 flex items-center gap-3 text-[10px] text-zinc-600">
        {lead.website && (
          <span className="flex items-center gap-0.5">
            <Globe className="h-2.5 w-2.5" />
            {lead.website.replace(/^https?:\/\//, "").slice(0, 20)}
          </span>
        )}
        {lead.email && (
          <span className="flex items-center gap-0.5">
            <Mail className="h-2.5 w-2.5" />
            {lead.email.slice(0, 16)}
          </span>
        )}
      </div>

      {lead.lastContacted && (
        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-zinc-600">
          <Clock className="h-2.5 w-2.5" />
          {formatDate(lead.lastContacted)}
        </div>
      )}
    </div>
  );
}

export function KanbanBoard({ initialLeads }: { initialLeads: Lead[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const activeLead = activeId ? leads.find((l) => l.id === activeId) : null;

  const getColumnLeads = (status: string) =>
    leads.filter((l) => l.status === status);

  const handleDragStart = (e: DragStartEvent) => {
    setActiveId(e.active.id as string);
  };

  const handleDragEnd = async (e: DragEndEvent) => {
    const { active, over } = e;
    setActiveId(null);

    if (!over) return;

    const leadId = active.id as string;
    const overId = over.id as string;

    // Check if dropped on a column
    const targetColumn = COLUMNS.find((c) => c.id === overId);
    if (targetColumn) {
      const lead = leads.find((l) => l.id === leadId);
      if (!lead || lead.status === targetColumn.id) return;

      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId ? { ...l, status: targetColumn.id } : l
        )
      );

      try {
        await updateLeadStatus(leadId, targetColumn.id as Lead["status"] as Parameters<typeof updateLeadStatus>[1]);
        toast.success(`${lead.companyName} → ${getStatusLabel(targetColumn.id)}`);
      } catch {
        toast.error("Failed to update status");
        setLeads(initialLeads);
      }
      return;
    }

    // Dropped on another card — find which column the card is in
    const overLead = leads.find((l) => l.id === overId);
    if (!overLead) return;

    const lead = leads.find((l) => l.id === leadId);
    if (!lead || lead.status === overLead.status) return;

    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId ? { ...l, status: overLead.status } : l
      )
    );

    try {
      await updateLeadStatus(leadId, overLead.status as Lead["status"] as Parameters<typeof updateLeadStatus>[1]);
      toast.success(`${lead.companyName} → ${getStatusLabel(overLead.status)}`);
    } catch {
      toast.error("Failed to update status");
      setLeads(initialLeads);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full gap-3 overflow-x-auto p-4">
        {COLUMNS.map((col) => {
          const colLeads = getColumnLeads(col.id);
          return (
            <div
              key={col.id}
              id={col.id}
              className={cn(
                "flex w-72 shrink-0 flex-col rounded-xl border-t-2 bg-zinc-900/50",
                col.color
              )}
            >
              {/* Column header */}
              <div className="flex items-center justify-between px-3 py-2.5">
                <span className="text-xs font-semibold text-zinc-300">
                  {col.label}
                </span>
                <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-500">
                  {colLeads.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                <SortableContext
                  items={colLeads.map((l) => l.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {colLeads.map((lead) => (
                    <LeadCard
                      key={lead.id}
                      lead={lead}
                      isDragging={lead.id === activeId}
                    />
                  ))}
                </SortableContext>

                {colLeads.length === 0 && (
                  <div className="flex h-16 items-center justify-center rounded-lg border border-dashed border-zinc-800 text-xs text-zinc-700">
                    Drop here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <DragOverlay>
        {activeLead && (
          <div className="rotate-2 rounded-lg border border-zinc-700 bg-zinc-800 p-3 shadow-2xl w-72 opacity-95">
            <p className="text-sm font-medium text-zinc-100">{activeLead.companyName}</p>
            <span className={cn("text-[10px]", getQualityColor(activeLead.websiteQuality))}>
              {getQualityLabel(activeLead.websiteQuality)}
            </span>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
