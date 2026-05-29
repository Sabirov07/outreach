"use client";

import React, { useState, useCallback, useEffect } from "react";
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
  Send, Clock, Star, Upload, Search, SlidersHorizontal,
} from "lucide-react";
import {
  cn, formatDate, getStatusColor, getStatusLabel,
  getQualityColor, getQualityLabel, getPriorityColor, needsFollowUp,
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

const STATUS_OPTIONS = [
  { value: "ALL", label: "All statuses" },
  { value: "NEW", label: "New" },
  { value: "READY", label: "Ready" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "REPLIED", label: "Replied" },
  { value: "CLIENT", label: "Client" },
];

const QUALITY_OPTIONS = [
  { value: "ALL", label: "All quality" },
  { value: "NO_WEBSITE", label: "No website" },
  { value: "OLD", label: "Old" },
  { value: "BAD", label: "Bad" },
  { value: "GOOD", label: "Good" },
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

  // Memoize filtered leads
  const filteredLeads = React.useMemo(() => {
    return leads.filter(l => {
      if (statusFilter !== "ALL" && l.status !== statusFilter) return false;
      if (qualityFilter !== "ALL" && l.websiteQuality !== qualityFilter) return false;
      return true;
    });
  }, [leads, statusFilter, qualityFilter]);

  // Memoize selected lead IDs (map row keys -> actual lead ids)
  const selectedIds = React.useMemo(() =>
    Object.keys(rowSelection)
      .filter(k => rowSelection[k])
      .map(k => filteredLeads[parseInt(k)]?.id)
      .filter(Boolean) as string[],
    [rowSelection, filteredLeads]
  );

  const columns: ColumnDef<Lead>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <input type="checkbox" checked={table.getIsAllPageRowsSelected()}
          onChange={table.getToggleAllPageRowsSelectedHandler()}
          className="h-3.5 w-3.5 rounded border-zinc-600 accent-blue-500 cursor-pointer" />
      ),
      cell: ({ row }) => (
        <input type="checkbox" checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
          onClick={e => e.stopPropagation()}
          className="h-3.5 w-3.5 rounded border-zinc-600 accent-blue-500 cursor-pointer" />
      ),
      size: 36,
    },
    {
      accessorKey: "companyName",
      header: ({ column }) => <SortableHeader column={column} label="Company" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-medium text-zinc-100 truncate max-w-[180px]">{row.original.companyName}</span>
          {needsFollowUp(row.original) && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-950/60 border border-amber-900/40 px-1.5 py-0.5 text-[10px] font-medium text-amber-400">
              <Clock className="h-2.5 w-2.5" />
              Follow-up
            </span>
          )}
        </div>
      ),
    },
    {
      accessorKey: "websiteQuality",
      header: "Quality",
      cell: ({ row }) => (
        <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium border", getQualityColor(row.original.websiteQuality))}>
          {getQualityLabel(row.original.websiteQuality)}
        </span>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <span className="text-xs text-zinc-500 truncate max-w-[180px] block font-mono">
          {row.original.email || <span className="text-zinc-700 font-sans">—</span>}
        </span>
      ),
    },
    {
      accessorKey: "country",
      header: "Country",
      cell: ({ row }) => <span className="text-xs text-zinc-500">{row.original.country || "—"}</span>,
    },
    {
      accessorKey: "industry",
      header: "Industry",
      cell: ({ row }) => <span className="text-xs text-zinc-500 truncate max-w-[120px] block">{row.original.industry || "—"}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold border", getStatusColor(row.original.status))}>
          {getStatusLabel(row.original.status)}
        </span>
      ),
    },
    {
      accessorKey: "priority",
      header: "Pri",
      cell: ({ row }) => (
        <Star className={cn("h-3.5 w-3.5", getPriorityColor(row.original.priority))}
          fill={row.original.priority === "HIGH" ? "currentColor" : "none"} />
      ),
    },
    {
      accessorKey: "lastContacted",
      header: ({ column }) => <SortableHeader column={column} label="Last Contact" />,
      cell: ({ row }) => <span className="text-xs text-zinc-600">{formatDate(row.original.lastContacted)}</span>,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          {row.original.email && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedLead(row.original);
              }}
              className="p-1.5 rounded-lg bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 transition-colors"
              title="Send Email"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
      size: 50,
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

  const followUpCount = filteredLeads.filter(l => needsFollowUp(l)).length;

  return (
    <div className="flex h-full overflow-hidden">
      <div className={cn("flex flex-col flex-1 min-w-0 overflow-hidden", selectedLead && "mr-[500px]")}>

        {/* Toolbar */}
        <div className="flex items-center gap-2.5 px-6 h-14 border-b border-zinc-800/80 bg-zinc-950 shrink-0">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-600 pointer-events-none" />
            <Input
              placeholder="Search…"
              value={globalFilter}
              onChange={e => setGlobalFilter(e.target.value)}
              className="pl-9 h-9 w-64 text-sm bg-zinc-900/60 border-zinc-800"
            />
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(f => !f)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 h-9 text-sm font-medium border transition-colors",
              showFilters
                ? "bg-zinc-800 border-zinc-700 text-zinc-200"
                : "border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
            {(statusFilter !== "ALL" || qualityFilter !== "ALL") && (
              <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-blue-400" />
            )}
          </button>

          {showFilters && (
            <>
              <Select options={STATUS_OPTIONS} value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)} className="h-9 w-36 text-sm" />
              <Select options={QUALITY_OPTIONS} value={qualityFilter}
                onChange={e => setQualityFilter(e.target.value)} className="h-9 w-32 text-sm" />
            </>
          )}

          <div className="flex-1" />

          {/* Bulk actions */}
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2 border-r border-zinc-800 pr-3 mr-1">
              <span className="text-xs text-zinc-500">{selectedIds.length} selected</span>
              <Button size="sm" variant="outline" onClick={() => setShowBulkEmail(true)}
                className="h-9 text-sm border-zinc-700">
                <Send className="h-3.5 w-3.5 mr-1" /> Email {selectedIds.length}
              </Button>
              <Button size="sm" variant="destructive" onClick={handleDelete} className="h-9 w-9 p-0">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}

          <button onClick={() => setShowCSVImport(true)}
            className="flex items-center gap-1.5 rounded-lg px-3 h-9 text-sm font-medium border border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700 transition-colors">
            <Upload className="h-3.5 w-3.5" /> Import
          </button>

          <Button size="sm" onClick={() => setShowNewLead(true)} className="h-9 px-4 text-sm bg-white text-zinc-900 hover:bg-zinc-100 font-semibold">
            <Plus className="h-4 w-4 mr-1" /> New
            <kbd className="ml-1.5 text-[10px] opacity-50 font-mono">N</kbd>
          </Button>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-6 px-6 h-10 border-b border-zinc-800/50 bg-zinc-950/80 shrink-0 text-xs text-zinc-600">
          <span><span className="text-zinc-400 font-medium">{filteredLeads.length}</span> leads</span>
          <span><span className="text-zinc-400 font-medium">{filteredLeads.filter(l => l.status === "CLIENT").length}</span> clients</span>
          <span><span className="text-zinc-400 font-medium">{filteredLeads.filter(l => l.status === "REPLIED").length}</span> replied</span>
          {followUpCount > 0 && (
            <span className="text-amber-500/80">
              <span className="font-medium">{followUpCount}</span> follow-ups due
            </span>
          )}
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="sticky top-0 z-10 bg-zinc-950">
              <tr className="border-b border-zinc-800/80">
                {table.getHeaderGroups()[0].headers.map((header, i) => (
                  <th key={header.id}
                    className={cn(
                      "py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wide whitespace-nowrap",
                      i === 0 ? "pl-6 pr-3" : "px-3",
                    )}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/40">
              {table.getRowModel().rows.map(row => (
                <tr key={row.id} onClick={() => setSelectedLead(row.original)}
                  className={cn(
                    "cursor-pointer transition-colors group",
                    row.original.id === selectedLead?.id
                      ? "bg-zinc-800/70"
                      : "hover:bg-zinc-900/60"
                  )}>
                  {row.getVisibleCells().map((cell, i) => (
                    <td key={cell.id} className={cn(
                      "py-3.5 whitespace-nowrap",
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
            <div className="flex flex-col items-center justify-center py-20 gap-2 text-zinc-700">
              <Search className="h-10 w-10 text-zinc-800" />
              <p className="text-sm">No leads found</p>
              <p className="text-xs">Press <kbd className="text-zinc-500 mx-1">N</kbd> to add one</p>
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
      className="flex items-center gap-1 hover:text-zinc-300 transition-colors">
      {label}
      {sorted === "asc" ? <ArrowUp className="h-3 w-3" />
        : sorted === "desc" ? <ArrowDown className="h-3 w-3" />
        : <ArrowUpDown className="h-3 w-3 opacity-30" />}
    </button>
  );
}
