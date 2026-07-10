"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import {
  X, Globe, Mail, Phone, MapPin, Star, Clock, Send, Zap,
  CheckCircle2, ExternalLink, History, Info, Pen,
} from "lucide-react";
import {
  cn, formatDate, getStatusColor, getStatusLabel,
  getQualityColor, getQualityLabel, needsFollowUp,
} from "@/lib/utils";
import { EmailComposer } from "@/components/email/email-composer";
import { updateLead, updateLeadStatus } from "@/app/actions/leads";
import { sendFollowUpEmail } from "@/app/actions/email";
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

const STATUS_OPTIONS = [
  { value: "NEW", label: "New" },
  { value: "READY", label: "Ready" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "REPLIED", label: "Replied" },
  { value: "CLIENT", label: "Client" },
];

const TABS = [
  { id: "info", label: "Info", icon: Info },
  { id: "email", label: "Compose", icon: Pen },
  { id: "history", label: "History", icon: History },
] as const;

type Tab = "info" | "email" | "history";

export function CompanyPanel({ lead, onClose, onUpdate }: {
  lead: Lead;
  onClose: () => void;
  onUpdate: (lead: Lead) => void;
}) {
  const [activeTab, setActiveTab] = useState<Tab>(lead.email ? "email" : "info");
  const [notes, setNotes] = useState(lead.notes || "");
  const [savingNotes, setSavingNotes] = useState(false);
  const [sendingFollowUp, setSendingFollowUp] = useState(false);

  useEffect(() => {
    setNotes(lead.notes || "");
  }, [lead.id, lead.notes]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "e" || e.key === "E") setActiveTab("email");
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleStatusChange = async (status: string) => {
    try {
      await updateLeadStatus(lead.id, status as Parameters<typeof updateLeadStatus>[1]);
      onUpdate({ ...lead, status } as Lead);
      toast.success(`→ ${getStatusLabel(status)}`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update status"));
    }
  };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      await updateLead(lead.id, { notes });
      onUpdate({ ...lead, notes } as Lead);
      toast.success("Notes saved");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save notes"));
    } finally {
      setSavingNotes(false);
    }
  };

  const handleMarkContacted = async () => {
    try {
      await updateLead(lead.id, { status: "CONTACTED", lastContacted: new Date() });
      onUpdate({ ...lead, status: "CONTACTED", lastContacted: new Date() } as Lead);
      toast.success("Marked as contacted");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to mark as contacted"));
    }
  };

  const handleFollowUp = async () => {
    const pending = lead.followUps.find(f => !f.sentAt);
    if (!pending) { toast.error("No pending follow-ups"); return; }
    setSendingFollowUp(true);
    try {
      await sendFollowUpEmail(lead.id, pending.id);
      toast.success("Follow-up sent!");
      onUpdate({
        ...lead,
        followUps: lead.followUps.map(f => f.id === pending.id ? { ...f, sentAt: new Date() } : f),
        lastContacted: new Date(),
      } as Lead);
    } catch (err) { toast.error(getErrorMessage(err, "Failed to send follow-up")); }
    finally { setSendingFollowUp(false); }
  };

  const hasFollowUp = needsFollowUp(lead);
  const pendingFollowUp = lead.followUps.find(f => !f.sentAt);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="shrink-0 border-b border-slate-200 px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-slate-900 truncate">{lead.companyName}</h2>
            <div className="flex items-center flex-wrap gap-1.5 mt-1.5">
              <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium border", getQualityColor(lead.websiteQuality))}>
                {getQualityLabel(lead.websiteQuality)}
              </span>
              {lead.country && (
                <span className="text-[11px] text-slate-400">{lead.country}</span>
              )}
              {hasFollowUp && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-600">
                  <Clock className="h-2.5 w-2.5" /> Follow-up due
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Status + Actions */}
        <div className="flex items-center gap-2 mt-3">
          <Select options={STATUS_OPTIONS} value={lead.status}
            onChange={e => handleStatusChange(e.target.value)} className="flex-1 text-xs h-8" />
          <Button size="sm" onClick={() => setActiveTab("email")}
            className="h-8 text-xs shrink-0">
            <Zap className="h-3.5 w-3.5 mr-1" />
            Email <kbd className="ml-1 text-[9px] opacity-50">E</kbd>
          </Button>
          {hasFollowUp && pendingFollowUp && (
            <Button size="sm" variant="secondary" onClick={handleFollowUp}
              disabled={sendingFollowUp} className="h-8 text-xs shrink-0">
              <Send className="h-3.5 w-3.5 mr-1" />
              Follow-up
            </Button>
          )}
          <button onClick={handleMarkContacted}
            className="shrink-0 flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 text-slate-400 hover:text-emerald-600 hover:border-emerald-300 transition-colors">
            <CheckCircle2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="shrink-0 flex border-b border-slate-200">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActiveTab(id)}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors -mb-px border-b-2",
              activeTab === id
                ? "text-slate-900 border-emerald-500"
                : "text-slate-500 border-transparent hover:text-slate-800"
            )}>
            <Icon className="h-3.5 w-3.5" />
            {label}
            {id === "history" && lead.emails.length > 0 && (
              <span className="rounded-full bg-slate-100 px-1.5 text-[10px] text-slate-500">
                {lead.emails.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "info" && (
          <div className="p-5 space-y-5">
            {/* Contact info */}
            <div className="space-y-2.5">
              {lead.website && (
                <a href={lead.website} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-3 group">
                  <Globe className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="text-sm text-emerald-600 truncate group-hover:underline">{lead.website.replace(/^https?:\/\//, "")}</span>
                  <ExternalLink className="h-3 w-3 text-slate-300 opacity-0 group-hover:opacity-100 shrink-0" />
                </a>
              )}
              {lead.email && (
                <div className="flex items-center gap-3">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="text-sm text-slate-700 font-mono">{lead.email}</span>
                </div>
              )}
              {lead.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="text-sm text-slate-700">{lead.phone}</span>
                </div>
              )}
              {(lead.country || lead.industry) && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="text-sm text-slate-600">
                    {[lead.industry, lead.country].filter(Boolean).join(" · ")}
                  </span>
                </div>
              )}
              {lead.googleRating && (
                <div className="flex items-center gap-3">
                  <Star className="h-3.5 w-3.5 text-amber-500 shrink-0" fill="currentColor" />
                  <span className="text-sm text-slate-700">{lead.googleRating.toFixed(1)} <span className="text-slate-400">Google rating</span></span>
                </div>
              )}
            </div>

            {/* Timeline */}
            <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
              <div className="px-4 py-2 bg-slate-50">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Timeline</p>
              </div>
              <div className="px-4 py-2.5 flex items-center justify-between text-xs">
                <span className="text-slate-400">Added</span>
                <span className="text-slate-600">{formatDate(lead.createdAt)}</span>
              </div>
              {lead.lastContacted && (
                <div className="px-4 py-2.5 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Last contacted</span>
                  <span className="text-slate-600">{formatDate(lead.lastContacted)}</span>
                </div>
              )}
              {lead.followUps.map(f => (
                <div key={f.id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                  <span className="text-slate-400 capitalize">{f.type.replace("_", " ")}</span>
                  <span className={cn(f.sentAt ? "text-emerald-600" : "text-slate-400")}>
                    {f.sentAt ? `Sent ${formatDate(f.sentAt)}` : `Due ${formatDate(f.scheduledAt)}`}
                  </span>
                </div>
              ))}
            </div>

            {/* Website preview */}
            {lead.website && (
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-200">
                  <span className="text-[11px] text-slate-500 font-medium">Website preview</span>
                  <a href={lead.website} target="_blank" rel="noopener noreferrer"
                    className="text-[11px] text-emerald-600 hover:underline flex items-center gap-1">
                    Open <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </div>
                <iframe src={lead.website} className="w-full h-44 bg-white" sandbox="allow-scripts allow-same-origin" title="Preview" />
              </div>
            )}

            {/* Notes */}
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Notes</p>
              <Textarea value={notes} onChange={e => setNotes(e.target.value)}
                placeholder="Add notes about this lead…" className="text-sm min-h-[80px]" />
              {notes !== (lead.notes || "") && (
                <Button size="sm" variant="secondary" onClick={handleSaveNotes}
                  disabled={savingNotes} className="text-xs h-7">
                  {savingNotes ? "Saving…" : "Save notes"}
                </Button>
              )}
            </div>
          </div>
        )}

        {activeTab === "email" && (
          <EmailComposer lead={lead} onSent={emailData => {
            onUpdate({
              ...lead, status: "CONTACTED", lastContacted: new Date(),
              emails: [{ id: Date.now().toString(), ...emailData, sentAt: new Date(), type: "OUTREACH" }, ...lead.emails],
            } as Lead);
            setActiveTab("history");
            toast.success("Email sent!");
          }} />
        )}

        {activeTab === "history" && (
          <div className="p-5 space-y-2">
            {lead.emails.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Mail className="h-8 w-8 text-slate-300 mb-2" />
                <p className="text-sm text-slate-400">No emails sent yet</p>
                <button onClick={() => setActiveTab("email")} className="text-xs text-emerald-600 hover:underline mt-1">
                  Compose first email →
                </button>
              </div>
            ) : (
              lead.emails.map(email => (
                <div key={email.id} className="rounded-xl border border-slate-200 p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-800 truncate">{email.subject}</span>
                    <span className={cn(
                      "shrink-0 text-[10px] rounded-full px-2 py-0.5 font-medium",
                      email.type === "FOLLOWUP"
                        ? "bg-blue-50 text-blue-700"
                        : "bg-slate-100 text-slate-500"
                    )}>
                      {email.type === "FOLLOWUP" ? "Follow-up" : "Outreach"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{formatDate(email.sentAt)}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
