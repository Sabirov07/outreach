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
import {
  ArrowUpDown, ArrowUp, ArrowDown, Plus, Trash2,
  Send, Clock, Star, Upload, Search, SlidersHorizontal,
  ArrowDownUp, Kanban, MoreHorizontal,
} from "lucide-react";
import Link from "next/link";
import {
  cn, getStatusLabel, getQualityLabel, getStatusPillLight,
  getQualityPillLight, getPriorityColor, needsFollowUp,
  getInitials, avatarSolidFromString, formatRelative,
} from "@/lib/utils";
import { Select } from "@/components/ui/select";
import { CompanyPanel } from "@/components/leads/company-panel";
import { NewLeadDialog } from "@/components/leads/new-lead-dialog";
import { CSVImportDialog } from "@/components/leads/csv-import-dialog";
import { BulkEmailDialog } from "@/components/email/bulk-email-dialog";
import { deleteLeads } from "@/app/actions/leads";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/client-errors";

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
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const focusSearch = () => searchInputRef.current?.focus();
    window.addEventListener("leads:focus-search", focusSearch);
    return () => window.removeEventListener("leads:focus-search", focusSearch);
  }, []);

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

  const columns: ColumnDef<Lead>[] = [
    {
      id: "index",
      header: ({ table }) => (
        <div className="flex items-center gap-2">
          <input type="checkbox" checked={table.getIsAllPageRowsSelected()}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
            className="h-3.5 w-3.5 rounded border-slate-300 accent-emerald-500 cursor-pointer" />
          <span>#</span>
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <input type="checkbox" checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            onClick={e => e.stopPropagation()}
            className={cn(
              "h-3.5 w-3.5 rounded border-slate-300 accent-emerald-500 cursor-pointer",
              row.getIsSelected() ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            )} />
          <span className="text-xs tabular-nums text-slate-400 w-4">{row.index + 1}</span>
        </div>
      ),
      size: 56,
    },
    {
      accessorKey: "companyName",
      header: ({ column }) => <SortableHeader column={column} label="Company Name" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white shadow-sm",
            avatarSolidFromString(row.original.companyName)
          )}>
            {getInitials(row.original.companyName)}
          </div>
          <span className="font-semibold text-slate-800 truncate max-w-[200px]">{row.original.companyName}</span>
          {needsFollowUp(row.original) && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-600">
              <Clock className="h-2.5 w-2.5" /> Follow-up
            </span>
          )}
        </div>
      ),
    },
    {
      accessorKey: "industry",
      header: "Industry",
      cell: ({ row }) => <span className="text-slate-500">{row.original.industry || "—"}</span>,
    },
    {
      accessorKey: "country",
      header: "Location",
      cell: ({ row }) => <span className="text-slate-500">{row.original.country || "—"}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <span className={cn("inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium", getStatusPillLight(row.original.status))}>
          {getStatusLabel(row.original.status)}
        </span>
      ),
    },
    {
      accessorKey: "lastContacted",
      header: ({ column }) => <SortableHeader column={column} label="Last Interaction" />,
      cell: ({ row }) => <span className="text-slate-500">{formatRelative(row.original.lastContacted)}</span>,
    },
    {
      accessorKey: "websiteQuality",
      header: "Quality",
      cell: ({ row }) => (
        <span className={cn("inline-flex items-center rounded-md px-2 py-1 text-xs font-medium", getQualityPillLight(row.original.websiteQuality))}>
          {getQualityLabel(row.original.websiteQuality)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-0.5">
          <Star className={cn("h-3.5 w-3.5 mr-1", getPriorityColor(row.original.priority))}
            fill={row.original.priority === "HIGH" ? "currentColor" : "none"} />
          {row.original.email && (
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedLead(row.original); }}
              className="rounded-lg p-1.5 text-emerald-600 opacity-0 transition hover:bg-emerald-50 group-hover:opacity-100"
              title="Send email"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); setSelectedLead(row.original); }}
            className="rounded-lg p-1.5 text-slate-400 opacity-0 transition hover:bg-slate-100 group-hover:opacity-100"
            title="Open"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      ),
      size: 90,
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
    try {
      await deleteLeads(selectedIds);
      setLeads(prev => prev.filter(l => !selectedIds.includes(l.id)));
      setRowSelection({});
      toast.success(`Deleted ${selectedIds.length} lead(s)`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete leads"));
    }
  };

  const handleLeadUpdate = useCallback((updated: Lead) => {
    setLeads(prev => prev.map(l => l.id === updated.id ? updated : l));
    setSelectedLead(updated);
  }, []);

  const handleLeadCreate = useCallback((newLead: Lead) => {
    setLeads(prev => [newLead, ...prev]);
    setShowNewLead(false);
  }, []);

  const toggleNameSort = () => {
    const col = table.getColumn("companyName");
    col?.toggleSorting(col.getIsSorted() === "asc");
  };

  return (
    <div className={cn("flex h-full min-w-0 flex-col overflow-hidden px-6 pb-6", selectedLead && "mr-[500px]")}>

      {/* Tabs (segmented) */}
      <div className="flex items-center gap-1 py-3 shrink-0">
        {TABS.map(tab => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => { setStatusFilter(tab.value); setRowSelection({}); }}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Card */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Toolbar */}
        <div className="flex items-center gap-2.5 px-4 h-16 border-b border-slate-100 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              ref={searchInputRef}
              placeholder="Search…"
              value={globalFilter}
              onChange={e => setGlobalFilter(e.target.value)}
              className="h-9 w-64 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <button onClick={toggleNameSort}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 h-9 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            <ArrowDownUp className="h-3.5 w-3.5" /> Sort
          </button>

          <button
            onClick={() => setShowFilters(f => !f)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg border px-3 h-9 text-sm font-medium transition-colors",
              showFilters || qualityFilter !== "ALL"
                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filter
            {qualityFilter !== "ALL" && <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-emerald-500" />}
          </button>

          {showFilters && (
            <Select options={QUALITY_OPTIONS} value={qualityFilter}
              onChange={e => setQualityFilter(e.target.value)}
              className="h-9 w-36 text-sm bg-white border-slate-200 text-slate-700" />
          )}

          <div className="flex-1" />

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2 border-r border-slate-200 pr-3 mr-1">
              <span className="text-xs text-slate-500">{selectedIds.length} selected</span>
              <button onClick={() => setShowBulkEmail(true)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 h-9 text-sm font-medium text-slate-700 hover:bg-slate-50">
                <Send className="h-3.5 w-3.5" /> Email
              </button>
              <button onClick={handleDelete}
                className="flex items-center justify-center rounded-lg bg-rose-50 text-rose-600 h-9 w-9 hover:bg-rose-100">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <Link
            href="/pipeline"
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 lg:flex"
            title="Open board view"
          >
            <Kanban className="h-3.5 w-3.5" /> Board View
          </Link>

          <button onClick={() => setShowCSVImport(true)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 h-9 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            <Upload className="h-3.5 w-3.5" /> Import
          </button>

          <button onClick={() => setShowNewLead(true)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 h-9 text-sm font-semibold text-white hover:bg-emerald-600 shadow-sm transition-colors">
            <Plus className="h-4 w-4" /> Add Lead
          </button>
        </div>

        {/* Table */}
        <div className="min-w-0 flex-1 overflow-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-50">
              <tr className="border-b border-slate-200">
                {table.getHeaderGroups()[0].headers.map((header, i) => (
                  <th key={header.id}
                    className={cn(
                      "py-3 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap",
                      i === 0 ? "pl-5 pr-3" : "px-3",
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
                    "cursor-pointer border-b border-slate-100 transition-colors group",
                    row.original.id === selectedLead?.id
                      ? "bg-emerald-50/60"
                      : row.getIsSelected()
                        ? "bg-blue-50/50"
                        : "hover:bg-slate-50"
                  )}>
                  {row.getVisibleCells().map((cell, i) => (
                    <td key={cell.id} className={cn(
                      "py-3 whitespace-nowrap",
                      i === 0 ? "pl-5 pr-3" : "px-3",
                    )}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          {table.getRowModel().rows.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                <Search className="h-6 w-6 text-slate-400" />
              </div>
              <p className="text-sm font-medium text-slate-600">No leads found</p>
              <button onClick={() => setShowNewLead(true)}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 h-9 text-sm font-semibold text-white hover:bg-emerald-600">
                <Plus className="h-4 w-4" /> Add your first lead
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right panel */}
      {selectedLead && (
        <div className="fixed right-0 top-0 h-full w-[500px] border-l border-slate-200 bg-white z-20 shadow-2xl">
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
      className="flex items-center gap-1 hover:text-slate-600 transition-colors">
      {label}
      {sorted === "asc" ? <ArrowUp className="h-3 w-3" />
        : sorted === "desc" ? <ArrowDown className="h-3 w-3" />
        : <ArrowUpDown className="h-3 w-3 opacity-30" />}
    </button>
  );
}
