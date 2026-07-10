"use client";

import React, { useState } from "react";
import { Dialog, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { createLead } from "@/app/actions/leads";
import { DEFAULT_SEARCH_COUNTRY } from "@/lib/search-defaults";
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
  { value: "UNKNOWN", label: "Unknown" },
  { value: "NO_WEBSITE", label: "No website" },
  { value: "OLD", label: "Old" },
  { value: "BAD", label: "Bad" },
  { value: "GOOD", label: "Good" },
];

const PRIORITY_OPTIONS = [
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LOW", label: "Low" },
];

export function NewLeadDialog({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (lead: Lead) => void;
}) {
  const [form, setForm] = useState({
    companyName: "",
    website: "",
    email: "",
    phone: "",
    country: DEFAULT_SEARCH_COUNTRY,
    industry: "",
    websiteQuality: "UNKNOWN",
    priority: "MEDIUM",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.companyName.trim()) return;
    setLoading(true);
    try {
      const lead = await createLead({
        companyName: form.companyName,
        website: form.website || undefined,
        email: form.email || undefined,
        phone: form.phone || undefined,
        country: form.country || undefined,
        industry: form.industry || undefined,
        websiteQuality: form.websiteQuality as "UNKNOWN" | "NO_WEBSITE" | "OLD" | "BAD" | "GOOD",
        priority: form.priority as "HIGH" | "MEDIUM" | "LOW",
      });
      onCreate({ ...lead, emails: [], followUps: [] } as Lead);
      setForm({ companyName: "", website: "", email: "", phone: "", country: DEFAULT_SEARCH_COUNTRY, industry: "", websiteQuality: "UNKNOWN", priority: "MEDIUM" });
      toast.success("Lead created");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to create lead"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>New Lead</DialogTitle>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="text-xs text-slate-500 mb-1 block font-medium">Company Name *</label>
          <Input
            autoFocus
            value={form.companyName}
            onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
            placeholder="Company XYZ"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-500 mb-1 block font-medium">Website</label>
            <Input
              value={form.website}
              onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
              placeholder="https://..."
            />
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block font-medium">Email</label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="contact@company.com"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-500 mb-1 block font-medium">Country</label>
            <Input
              value={form.country}
              onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block font-medium">Industry</label>
            <Input
              value={form.industry}
              onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}
              placeholder="Restaurant, Construction..."
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-500 mb-1 block font-medium">Website Quality</label>
            <Select
              options={QUALITY_OPTIONS}
              value={form.websiteQuality}
              onChange={(e) => setForm((f) => ({ ...f, websiteQuality: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block font-medium">Priority</label>
            <Select
              options={PRIORITY_OPTIONS}
              value={form.priority}
              onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={loading || !form.companyName.trim()}>
            {loading ? "Creating..." : "Create Lead"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
