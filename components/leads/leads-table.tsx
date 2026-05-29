"use client";

import React, { useState, useCallback } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  RowSelectionState,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  ArrowUpDown, ArrowUp, ArrowDown, Plus, Trash2,
  Send, Clock, Star, Upload, Search, SlidersHorizontal, List,
} from "lucide-react";
import {
  cn, getStatusLabel, getQualityLabel, getStatusPillLight,
  getQualityPillLight, getPriorityColor, needsFollowUp,
  getInitials, avatarColorFromString, formatRelative,
} from "@/lib/utils";
import { CompanyPanel } from "@/components/leads/company-panel";
import { NewLeadDialog } from "@/components/leads/new-lead-dialog";
import { CSVImportDialog } from "@/components/leads/csv-import-dialog";
import { BulkEmailDialog } from "@/components/email/bulk-email-dialog";
import { deleteLeads } from "@/app/actions/leads";
import { toast } from "sonner";

type Lead = {
  id: string;
  companyName: string;
  website: string | null;
  websiteQuality: string;
  email: string | null;
  phone: string | null;
  country: string | null;
  industry: string | null;
  status: string;
  priority: string;
  notes: string | null;
  googleRating: number | null;
  lastContacted: Date | null;
  createdAt: Date;
  emails: { id: string; subject: string; sentAt: Date; type: string }[];
  followUps: { id: string; scheduledAt: Date; sentAt: Date | null; type: string }[];
};

const QUALITY_OPTIONS = [
  { value: "ALL", label: "All quality" },
  { value: "NO_WEBSITE", label: "No website" },
  { value: "OLD", label: "Old" },
  { value: "BAD", label: "Bad" },
  { value: "GOOD", label: "Good" },
];

const TABS = [
  { value: "ALL", label: "All Leads" },
  { value: "NEW", label: "New" },
  { value: "READY", label: "Ready" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "REPLIED", label: "Replied" },
  { value: "CLIENT", label: "Clients" },
];

export function LeadsTable({ initialLeads }: { initialLeads: Lead[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [qualityFilter, setQualityFilter] = useState("ALL");
  const [showNewLead, setShowNewLead] = useState(false);
  const [showCSVImport, setShowCSVImport] = useState(false);
  const [showBulkEmail, setShowBulkEmail] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const filteredLeads = React.useMemo(() => {
    return leads.filter(l => {
      if (statusFilter !== "ALL" && l.status !== statusFilter) return false;
      if (qualityFilter !== "ALL" && l.websiteQuality !== qualityFilter) return false;
      return true;
    });
  }, [leads, statusFilter, qualityFilter]);

  const selectedIds = React.useMemo(() =>
    Object.keys(rowSelection)
      .filter(k => rowSelection[k])
      .map(k => filteredLeads[parseInt(k)]?.id)
      .filter(Boolean) as string[],
    [rowSelection, filteredLeads]
  );

  // Counts per tab (ignoring the status filter itself)
  const tabCounts = React.useMemo(() => {
    const base = leads.filter(l => qualityFilter === "ALL" || l.websiteQuality === qualityFilter);
    const counts: Record<string, number> = { ALL: base.length };
    for (const t of TABS) {
      if (t.value === "ALL") continue;
      counts[t.value] = base.filter(l => l.status === t.value).length;
    }
    return counts;
  }, [leads, qualityFilter]);

  const columns: ColumnDef<Lead>[] = [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => (
        <div className="relative flex h-4 w-5 items-center justify-center">
          <span className={cn(
            "text-xs tabular-nums text-zinc-400",
            row.getIsSelected() ? "hidden" : "group-hover:hidden"
          )}>
            {row.index + 1}
          </span>
          <input type="checkbox" checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            onClick={e => e.stopPropagation()}
            className={cn(
              "h-3.5 w-3.5 rounded border-zinc-300 accent-emerald-600 cursor-pointer",
              row.getIsSelected() ? "block" : "hidden group-hover:block"
            )} />
        </div>
      ),
      size: 40,
    },
    {
      accessorKey: "companyName",
      header: ({ column }) => <SortableHeader column={column} label="Company Name" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
            avatarColorFromString(row.original.companyName)
          )}>
            {getInitials(row.original.companyName)}
          </div>
          <span className="font-medium text-zinc-800 truncate max-w-[200px]">{row.original.companyName}</span>
          {needsFollowUp(row.original) && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-600 ring-1 ring-inset ring-amber-100">
              <Clock className="h-2.5 w-2.5" />
              Follow-up
            </span>
          )}
        </div>
      ),
    },
    {
      accessorKey: "industry",
      header: "Industry",
      cell: ({ row }) => <span className="text-zinc-600">{row.original.industry || "—"}</span>,
    },
    {
      accessorKey: "country",
      header: "Location",
      cell: ({ row }) => <span className="text-zinc-600">{row.original.country || "—"}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const { pill, dot } = getStatusPillLight(row.original.status);
        return (
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", pill)}>
            <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
            {getStatusLabel(row.original.status)}
          </span>
        );
      },
    },
    {
      accessorKey: "lastContacted",
      header: ({ column }) => <SortableHeader column={column} label="Last Interaction" />,
      cell: ({ row }) => <span className="text-zinc-500">{formatRelative(row.original.lastContacted)}</span>,
    },
    {
      accessorKey: "websiteQuality",
      header: "Quality",
      cell: ({ row }) => (
        <span className={cn("inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset", getQualityPillLight(row.original.websiteQuality))}>
          {getQualityLabel(row.original.websiteQuality)}
        </span>
      ),
    },
    {
      accessorKey: "priority",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <Star className={cn("h-3.5 w-3.5", getPriorityColor(row.original.priority))}
            fill={row.original.priority === "HIGH" ? "currentColor" : "none"} />
          {row.original.email && (
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedLead(row.original); }}
              className="rounded-lg p-1.5 text-emerald-600 opacity-0 transition-opacity hover:bg-emerald-50 group-hover:opacity-100"
              title="Send email"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
      size: 70,
    },
  ];

  const table = useReactTable({
    data: filteredLeads,
    columns,
    state: { sorting, globalFilter, rowSelection },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    enableRowSelection: true,
  });

  const handleDelete = async () => {
    if (!selectedIds.length || !confirm(`Delete ${selectedIds.length} lead(s)?`)) return;
    await deleteLeads(selectedIds);
    setLeads(prev => prev.filter(l => !selectedIds.includes(l.id)));
    setRowSelection({});
    toast.success(`Deleted ${selectedIds.length} lead(s)`);
  };

  const handleLeadUpdate = useCallback((updated: Lead) => {
    setLeads(prev => prev.map(l => l.id === updated.id ? updated : l));
    setSelectedLead(updated);
  }, []);

  const handleLeadCreate = useCallback((newLead: Lead) => {
    setLeads(prev => [newLead, ...prev]);
    setShowNewLead(false);
  }, []);

  return (
    <div className="flex h-full overflow-hidden bg-white">
      <div className={cn("flex flex-col flex-1 min-w-0 overflow-hidden", selectedLead && "mr-[500px]")}>

        {/* Tabs */}
        <div className="flex items-center gap-1 px-6 border-b border-zinc-200 shrink-0">
          {TABS.map(tab => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                onClick={() => { setStatusFilter(tab.value); setRowSelection({}); }}
                className={cn(
                  "relative flex items-center gap-1.5 px-3 py-3 text-sm font-medium transition-colors -mb-px border-b-2",
                  active
                    ? "border-emerald-600 text-zinc-900"
                    : "border-transparent text-zinc-500 hover:text-zinc-800"
                )}
              >
                {tab.label}
                <span className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                  active ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-500"
                )}>
                  {tabCounts[tab.value] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-2.5 px-6 h-14 border-b border-zinc-200 bg-white shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400 pointer-events-none" />
            <Input
              placeholder="Search…"
              value={globalFilter}
              onChange={e => setGlobalFilter(e.target.value)}
              className="pl-9 h-9 w-64 text-sm bg-zinc-50 border-zinc-200 text-zinc-800 placeholder:text-zinc-400"
            />
          </div>

          <button
            onClick={() => setShowFilters(f => !f)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 h-9 text-sm font-medium border transition-colors",
              showFilters || qualityFilter !== "ALL"
                ? "bg-zinc-100 border-zinc-300 text-zinc-700"
                : "border-zinc-200 text-zinc-500 hover:text-zinc-700 hover:border-zinc-300"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter
            {qualityFilter !== "ALL" && <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-emerald-500" />}
          </button>

          {showFilters && (
            <Select options={QUALITY_OPTIONS} value={qualityFilter}
              onChange={e => setQualityFilter(e.target.value)}
              className="h-9 w-36 text-sm bg-white border-zinc-200 text-zinc-700" />
          )}

          <div className="flex-1" />

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2 border-r border-zinc-200 pr-3 mr-1">
              <span className="text-xs text-zinc-500">{selectedIds.length} selected</span>
              <Button size="sm" variant="outline" onClick={() => setShowBulkEmail(true)}
                className="h-9 text-sm border-zinc-200 text-zinc-700 hover:bg-zinc-50">
                <Send className="h-3.5 w-3.5 mr-1" /> Email {selectedIds.length}
              </Button>
              <Button size="sm" variant="destructive" onClick={handleDelete} className="h-9 w-9 p-0">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}

          <div className="hidden md:flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 h-9 text-sm font-medium text-zinc-500">
            <List className="h-3.5 w-3.5" /> List View
          </div>

          <button onClick={() => setShowCSVImport(true)}
            className="flex items-center gap-1.5 rounded-lg px-3 h-9 text-sm font-medium border border-zinc-200 text-zinc-500 hover:text-zinc-700 hover:border-zinc-300 transition-colors">
            <Upload className="h-3.5 w-3.5" /> Import
          </button>

          <Button size="sm" onClick={() => setShowNewLead(true)}
            className="h-9 px-4 text-sm bg-emerald-600 text-white hover:bg-emerald-700 font-semibold shadow-sm">
            <Plus className="h-4 w-4 mr-1" /> Add Lead
            <kbd className="ml-1.5 text-[10px] opacity-60 font-mono">N</kbd>
          </Button>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="sticky top-0 z-10 bg-zinc-50/90 backdrop-blur-sm">
              <tr className="border-b border-zinc-200">
                {table.getHeaderGroups()[0].headers.map((header, i) => (
                  <th key={header.id}
                    className={cn(
                      "py-3 text-left text-[11px] font-semibold text-zinc-400 uppercase tracking-wide whitespace-nowrap",
                      i === 0 ? "pl-6 pr-3" : "px-3",
                    )}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.getRowModel().rows.map(row => (
                <tr key={row.id} onClick={() => setSelectedLead(row.original)}
                  className={cn(
                    "cursor-pointer border-b border-zinc-100 transition-colors group",
                    row.original.id === selectedLead?.id
                      ? "bg-emerald-50/50"
                      : row.getIsSelected()
                        ? "bg-blue-50/40"
                        : "hover:bg-zinc-50"
                  )}>
                  {row.getVisibleCells().map((cell, i) => (
                    <td key={cell.id} className={cn(
                      "py-3 whitespace-nowrap",
                      i === 0 ? "pl-6 pr-3" : "px-3",
                    )}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          {table.getRowModel().rows.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 gap-2 text-zinc-400">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100">
                <Search className="h-6 w-6 text-zinc-400" />
              </div>
              <p className="text-sm font-medium text-zinc-600">No leads found</p>
              <p className="text-xs text-zinc-400">Press <kbd>N</kbd> to add one</p>
            </div>
          )}
        </div>
      </div>

      {/* Right panel */}
      {selectedLead && (
        <div className="fixed right-0 top-0 h-full w-[500px] border-l border-zinc-800/80 bg-zinc-950 z-20 shadow-2xl">
          <CompanyPanel lead={selectedLead} onClose={() => setSelectedLead(null)} onUpdate={handleLeadUpdate} />
        </div>
      )}

      <NewLeadDialog open={showNewLead} onClose={() => setShowNewLead(false)} onCreate={handleLeadCreate} />
      <CSVImportDialog open={showCSVImport} onClose={() => setShowCSVImport(false)}
        onImport={imported => { setLeads(prev => [...(imported as unknown as Lead[]), ...prev]); setShowCSVImport(false); toast.success(`Imported ${imported.length} leads`); }} />
      {showBulkEmail && (
        <BulkEmailDialog leadIds={selectedIds} onClose={() => setShowBulkEmail(false)}
          onDone={() => { setShowBulkEmail(false); setRowSelection({}); toast.success("Bulk emails sent!"); }} />
      )}
    </div>
  );
}

function SortableHeader({ column, label }: {
  column: { getIsSorted: () => false | "asc" | "desc"; toggleSorting: (d?: boolean) => void };
  label: string;
}) {
  const sorted = column.getIsSorted();
  return (
    <button onClick={() => column.toggleSorting(sorted === "asc")}
      className="flex items-center gap-1 hover:text-zinc-700 transition-colors">
      {label}
      {sorted === "asc" ? <ArrowUp className="h-3 w-3" />
        : sorted === "desc" ? <ArrowDown className="h-3 w-3" />
        : <ArrowUpDown className="h-3 w-3 opacity-30" />}
    </button>
  );
}
