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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Mail,
  Send,
  RefreshCw,
  Clock,
  Star,
  Upload,
} from "lucide-react";
import {
  cn,
  formatDate,
  getStatusColor,
  getStatusLabel,
  getQualityColor,
  getQualityLabel,
  getPriorityColor,
  needsFollowUp,
} from "@/lib/utils";
import { CompanyPanel } from "@/components/leads/company-panel";
import { NewLeadDialog } from "@/components/leads/new-lead-dialog";
import { CSVImportDialog } from "@/components/leads/csv-import-dialog";
import { BulkEmailDialog } from "@/components/email/bulk-email-dialog";
import { deleteLeads, updateLeadStatus } from "@/app/actions/leads";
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

const PRIORITY_OPTIONS = [
  { value: "ALL", label: "All priority" },
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LOW", label: "Low" },
];

export function LeadsTable({ initialLeads }: { initialLeads: Lead[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [qualityFilter, setQualityFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [showNewLead, setShowNewLead] = useState(false);
  const [showCSVImport, setShowCSVImport] = useState(false);
  const [showBulkEmail, setShowBulkEmail] = useState(false);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "n" || e.key === "N") setShowNewLead(true);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const filteredLeads = leads.filter((lead) => {
    if (statusFilter !== "ALL" && lead.status !== statusFilter) return false;
    if (qualityFilter !== "ALL" && lead.websiteQuality !== qualityFilter) return false;
    if (priorityFilter !== "ALL" && lead.priority !== priorityFilter) return false;
    return true;
  });

  const columns: ColumnDef<Lead>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <input
          type="checkbox"
          checked={table.getIsAllPageRowsSelected()}
          onChange={table.getToggleAllPageRowsSelectedHandler()}
          className="accent-blue-500"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
          onClick={(e) => e.stopPropagation()}
          className="accent-blue-500"
        />
      ),
      size: 32,
    },
    {
      accessorKey: "companyName",
      header: ({ column }) => (
        <SortableHeader column={column} label="Company" />
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-zinc-100">{row.original.companyName}</span>
          {needsFollowUp(row.original) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-900/60 px-1.5 py-0.5 text-[10px] text-orange-300">
              <Clock className="h-2.5 w-2.5" /> Follow-up
            </span>
          )}
        </div>
      ),
    },
    {
      accessorKey: "website",
      header: "Website",
      cell: ({ row }) =>
        row.original.website ? (
          <a
            href={row.original.website}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-blue-400 hover:underline text-xs truncate max-w-[140px] block"
          >
            {row.original.website.replace(/^https?:\/\//, "")}
          </a>
        ) : (
          <span className="text-zinc-600 text-xs">—</span>
        ),
    },
    {
      accessorKey: "websiteQuality",
      header: "Quality",
      cell: ({ row }) => (
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
            getQualityColor(row.original.websiteQuality)
          )}
        >
          {getQualityLabel(row.original.websiteQuality)}
        </span>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <span className="text-xs text-zinc-400 truncate max-w-[160px] block">
          {row.original.email || "—"}
        </span>
      ),
    },
    {
      accessorKey: "country",
      header: "Country",
      cell: ({ row }) => (
        <span className="text-xs text-zinc-400">{row.original.country || "—"}</span>
      ),
    },
    {
      accessorKey: "industry",
      header: "Industry",
      cell: ({ row }) => (
        <span className="text-xs text-zinc-400 truncate max-w-[120px] block">
          {row.original.industry || "—"}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
            getStatusColor(row.original.status)
          )}
        >
          {getStatusLabel(row.original.status)}
        </span>
      ),
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Star
            className={cn("h-3 w-3", getPriorityColor(row.original.priority))}
            fill={row.original.priority === "HIGH" ? "currentColor" : "none"}
          />
          <span className={cn("text-xs", getPriorityColor(row.original.priority))}>
            {row.original.priority}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "lastContacted",
      header: ({ column }) => <SortableHeader column={column} label="Last Contact" />,
      cell: ({ row }) => (
        <span className="text-xs text-zinc-500">
          {formatDate(row.original.lastContacted)}
        </span>
      ),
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

  const selectedIds = Object.keys(rowSelection)
    .filter((k) => rowSelection[k])
    .map((k) => filteredLeads[parseInt(k)]?.id)
    .filter(Boolean);

  const handleDelete = async () => {
    if (!selectedIds.length) return;
    if (!confirm(`Delete ${selectedIds.length} lead(s)?`)) return;
    await deleteLeads(selectedIds);
    setLeads((prev) => prev.filter((l) => !selectedIds.includes(l.id)));
    setRowSelection({});
    toast.success(`Deleted ${selectedIds.length} lead(s)`);
  };

  const handleLeadUpdate = useCallback((updated: Lead) => {
    setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
    setSelectedLead(updated);
  }, []);

  const handleLeadCreate = useCallback((newLead: Lead) => {
    setLeads((prev) => [newLead, ...prev]);
    setShowNewLead(false);
  }, []);

  return (
    <div className="flex h-full">
      {/* Main table area */}
      <div className={cn("flex flex-col flex-1 min-w-0", selectedLead && "mr-[480px]")}>
        {/* Toolbar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800">
          <div className="relative flex-1 max-w-xs">
            <Input
              placeholder="Search leads... (⌘K)"
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="pl-3 text-sm"
            />
          </div>

          <Select
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-36"
          />
          <Select
            options={QUALITY_OPTIONS}
            value={qualityFilter}
            onChange={(e) => setQualityFilter(e.target.value)}
            className="w-32"
          />
          <Select
            options={PRIORITY_OPTIONS}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-32"
          />

          <div className="flex-1" />

          {selectedIds.length > 0 && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowBulkEmail(true)}
              >
                <Send className="h-3.5 w-3.5 mr-1.5" />
                Email {selectedIds.length}
              </Button>
              <Button variant="destructive" size="sm" onClick={handleDelete}>
                <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                Delete
              </Button>
            </>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCSVImport(true)}
          >
            <Upload className="h-3.5 w-3.5 mr-1.5" />
            Import
          </Button>

          <Button size="sm" onClick={() => setShowNewLead(true)}>
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            New Lead <kbd className="ml-1.5 text-[10px] opacity-60">N</kbd>
          </Button>
        </div>

        {/* Stats bar */}
        <div className="flex items-center gap-4 px-4 py-2 border-b border-zinc-800 text-xs text-zinc-500">
          <span>{filteredLeads.length} leads</span>
          <span>·</span>
          <span>{filteredLeads.filter((l) => l.status === "CLIENT").length} clients</span>
          <span>·</span>
          <span>{filteredLeads.filter((l) => needsFollowUp(l)).length} follow-ups needed</span>
          {selectedIds.length > 0 && (
            <>
              <span>·</span>
              <span className="text-blue-400">{selectedIds.length} selected</span>
            </>
          )}
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-3 py-2.5 text-left text-xs font-medium text-zinc-500 whitespace-nowrap"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => setSelectedLead(row.original)}
                  className={cn(
                    "border-b border-zinc-800/50 cursor-pointer transition-colors",
                    row.original.id === selectedLead?.id
                      ? "bg-zinc-800/60"
                      : "hover:bg-zinc-900"
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-3 py-2.5 whitespace-nowrap">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
              {table.getRowModel().rows.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="py-16 text-center text-zinc-600"
                  >
                    No leads found. Press <kbd className="mx-1 text-zinc-400">N</kbd> to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right panel */}
      {selectedLead && (
        <div className="fixed right-0 top-0 h-full w-[480px] border-l border-zinc-800 bg-zinc-950 z-20">
          <CompanyPanel
            lead={selectedLead}
            onClose={() => setSelectedLead(null)}
            onUpdate={handleLeadUpdate}
          />
        </div>
      )}

      {/* Dialogs */}
      <NewLeadDialog
        open={showNewLead}
        onClose={() => setShowNewLead(false)}
        onCreate={handleLeadCreate}
      />
      <CSVImportDialog
        open={showCSVImport}
        onClose={() => setShowCSVImport(false)}
        onImport={(imported) => {
          setLeads((prev) => [...(imported as unknown as Lead[]), ...prev]);
          setShowCSVImport(false);
          toast.success(`Imported ${imported.length} leads`);
        }}
      />
      {showBulkEmail && (
        <BulkEmailDialog
          leadIds={selectedIds}
          onClose={() => setShowBulkEmail(false)}
          onDone={() => {
            setShowBulkEmail(false);
            setRowSelection({});
            toast.success("Bulk emails sent!");
          }}
        />
      )}
    </div>
  );
}

function SortableHeader({
  column,
  label,
}: {
  column: { getIsSorted: () => false | "asc" | "desc"; toggleSorting: (desc?: boolean) => void };
  label: string;
}) {
  const sorted = column.getIsSorted();
  return (
    <button
      onClick={() => column.toggleSorting(sorted === "asc")}
      className="flex items-center gap-1 hover:text-zinc-300 transition-colors"
    >
      {label}
      {sorted === "asc" ? (
        <ArrowUp className="h-3 w-3" />
      ) : sorted === "desc" ? (
        <ArrowDown className="h-3 w-3" />
      ) : (
        <ArrowUpDown className="h-3 w-3 opacity-40" />
      )}
    </button>
  );
}
