"use client";

import React, { useState, useCallback } from "react";
import { Dialog, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useDropzone } from "react-dropzone";
import Papa from "papaparse";
import { importLeadsFromCSV } from "@/app/actions/leads";
import { Upload, FileText, Check } from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/client-errors";

export function CSVImportDialog({
  open,
  onClose,
  onImport,
}: {
  open: boolean;
  onClose: () => void;
  onImport: (leads: Record<string, string>[]) => void;
}) {
  const [parsed, setParsed] = useState<Record<string, string>[]>([]);
  const [loading, setLoading] = useState(false);

  const onDrop = useCallback((files: File[]) => {
    const file = files[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setParsed(results.data as Record<string, string>[]);
      },
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: false,
  });

  const handleImport = async () => {
    if (!parsed.length) return;
    setLoading(true);
    try {
      const rows = parsed.map((row) => ({
        companyName: row["companyName"] || row["Company"] || row["Firma"] || row["name"] || Object.values(row)[0] || "Unknown",
        website: row["website"] || row["Website"] || row["Strona"] || "",
        email: row["email"] || row["Email"] || "",
        country: row["country"] || row["Country"] || row["Kraj"] || "",
        industry: row["industry"] || row["Industry"] || row["Branża"] || "",
        notes: row["notes"] || row["Notes"] || row["Notatki"] || "",
      })).filter((r) => r.companyName && r.companyName !== "Unknown");

      await importLeadsFromCSV(rows);
      onImport(rows);
      toast.success(`Imported ${rows.length} leads`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Import failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} className="max-w-md">
      <DialogTitle>Import CSV</DialogTitle>
      <div className="space-y-4">
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            isDragActive ? "border-emerald-400 bg-emerald-50" : "border-slate-200 hover:border-slate-300 bg-slate-50"
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2" />
          {isDragActive ? (
            <p className="text-sm text-emerald-600">Drop CSV here...</p>
          ) : (
            <>
              <p className="text-sm text-slate-600">Drop CSV here or click to browse</p>
              <p className="text-xs text-slate-400 mt-1">
                Columns: companyName, website, email, country, industry, notes
              </p>
            </>
          )}
        </div>

        {parsed.length > 0 && (
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
            <FileText className="h-4 w-4 text-slate-400" />
            <span className="text-sm text-slate-700">{parsed.length} rows loaded</span>
            <Check className="h-4 w-4 text-emerald-500 ml-auto" />
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            onClick={handleImport}
            disabled={!parsed.length || loading}
          >
            {loading ? "Importing..." : `Import ${parsed.length} leads`}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
