"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import {
  X,
  Globe,
  Mail,
  Phone,
  MapPin,
  Star,
  Clock,
  Send,
  Zap,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import {
  cn,
  formatDate,
  getStatusColor,
  getStatusLabel,
  getQualityColor,
  getQualityLabel,
  needsFollowUp,
} from "@/lib/utils";
import { EmailComposer } from "@/components/email/email-composer";
import { updateLead, updateLeadStatus } from "@/app/actions/leads";
import { sendFollowUpEmail } from "@/app/actions/email";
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
  { value: "NEW", label: "New" },
  { value: "READY", label: "Ready" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "REPLIED", label: "Replied" },
  { value: "CLIENT", label: "Client" },
];

export function CompanyPanel({
  lead,
  onClose,
  onUpdate,
}: {
  lead: Lead;
  onClose: () => void;
  onUpdate: (lead: Lead) => void;
}) {
  const [activeTab, setActiveTab] = useState<"info" | "email" | "history">("info");
  const [notes, setNotes] = useState(lead.notes || "");
  const [savingNotes, setSavingNotes] = useState(false);
  const [showComposer, setShowComposer] = useState(false);
  const [sendingFollowUp, setSendingFollowUp] = useState(false);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "e" || e.key === "E") setShowComposer(true);
      if (e.key === "Escape") {
        if (showComposer) setShowComposer(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [showComposer, onClose]);

  const handleStatusChange = async (status: string) => {
    const updated = await updateLeadStatus(lead.id, status as Lead["status"] as Parameters<typeof updateLeadStatus>[1]);
    onUpdate({ ...lead, status, lastContacted: status === "CONTACTED" ? new Date() : lead.lastContacted } as Lead);
    toast.success(`Status updated to ${getStatusLabel(status)}`);
  };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    await updateLead(lead.id, { notes });
    setSavingNotes(false);
    onUpdate({ ...lead, notes } as Lead);
    toast.success("Notes saved");
  };

  const handleMarkContacted = async () => {
    await updateLead(lead.id, { status: "CONTACTED", lastContacted: new Date() });
    onUpdate({ ...lead, status: "CONTACTED", lastContacted: new Date() } as Lead);
    toast.success("Marked as contacted");
  };

  const handleFollowUp = async () => {
    const pendingFollowUp = lead.followUps.find((f) => !f.sentAt);
    if (!pendingFollowUp) {
      toast.error("No pending follow-ups");
      return;
    }
    setSendingFollowUp(true);
    try {
      await sendFollowUpEmail(lead.id, pendingFollowUp.id);
      toast.success("Follow-up sent!");
      onUpdate({
        ...lead,
        followUps: lead.followUps.map((f) =>
          f.id === pendingFollowUp.id ? { ...f, sentAt: new Date() } : f
        ),
        lastContacted: new Date(),
      } as Lead);
    } catch (err) {
      toast.error("Failed to send follow-up");
    } finally {
      setSendingFollowUp(false);
    }
  };

  const hasFollowUp = needsFollowUp(lead);
  const pendingFollowUp = lead.followUps.find((f) => !f.sentAt);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-semibold text-white truncate">{lead.companyName}</h2>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                getQualityColor(lead.websiteQuality)
              )}
            >
              {getQualityLabel(lead.websiteQuality)}
            </span>
            {hasFollowUp && (
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-900/60 px-2 py-0.5 text-xs text-orange-300">
                <Clock className="h-3 w-3" /> Follow-up needed
              </span>
            )}
          </div>
        </div>
        <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 ml-3">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Status + quick actions */}
      <div className="flex items-center gap-2 px-5 py-3 border-b border-zinc-800">
        <Select
          options={STATUS_OPTIONS}
          value={lead.status}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="flex-1 text-xs"
        />
        <Button
          size="sm"
          variant="outline"
          onClick={() => { setShowComposer(true); setActiveTab("email"); }}
        >
          <Zap className="h-3.5 w-3.5 mr-1" />
          Email <kbd className="ml-1 text-[10px] opacity-50">E</kbd>
        </Button>
        {hasFollowUp && pendingFollowUp && (
          <Button
            size="sm"
            variant="secondary"
            onClick={handleFollowUp}
            disabled={sendingFollowUp}
          >
            <Send className="h-3.5 w-3.5 mr-1" />
            Follow-up
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={handleMarkContacted}>
          <CheckCircle2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-800">
        {(["info", "email", "history"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "flex-1 py-2.5 text-xs font-medium capitalize transition-colors",
              activeTab === tab
                ? "text-white border-b-2 border-white"
                : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            {tab === "email" ? "Compose" : tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "info" && (
          <div className="p-5 space-y-4">
            {/* Contact details */}
            <div className="space-y-2">
              {lead.website && (
                <a
                  href={lead.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-sm text-blue-400 hover:text-blue-300 group"
                >
                  <Globe className="h-4 w-4 text-zinc-600 group-hover:text-blue-400 shrink-0" />
                  <span className="truncate">{lead.website}</span>
                  <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100" />
                </a>
              )}
              {lead.email && (
                <div className="flex items-center gap-2.5 text-sm text-zinc-300">
                  <Mail className="h-4 w-4 text-zinc-600 shrink-0" />
                  {lead.email}
                </div>
              )}
              {lead.phone && (
                <div className="flex items-center gap-2.5 text-sm text-zinc-300">
                  <Phone className="h-4 w-4 text-zinc-600 shrink-0" />
                  {lead.phone}
                </div>
              )}
              {lead.country && (
                <div className="flex items-center gap-2.5 text-sm text-zinc-300">
                  <MapPin className="h-4 w-4 text-zinc-600 shrink-0" />
                  {lead.country}
                </div>
              )}
              {lead.googleRating && (
                <div className="flex items-center gap-2.5 text-sm text-zinc-300">
                  <Star className="h-4 w-4 text-yellow-500 shrink-0" fill="currentColor" />
                  {lead.googleRating.toFixed(1)} Google rating
                </div>
              )}
              {lead.industry && (
                <div className="flex items-center gap-2.5 text-sm text-zinc-400">
                  <span className="w-4 text-center text-zinc-600 shrink-0">#</span>
                  {lead.industry}
                </div>
              )}
            </div>

            {/* Website preview */}
            {lead.website && (
              <div className="rounded-lg border border-zinc-800 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 bg-zinc-900 border-b border-zinc-800">
                  <span className="text-xs text-zinc-500">Website Preview</span>
                  <a
                    href={lead.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-400 hover:underline"
                  >
                    Open
                  </a>
                </div>
                <iframe
                  src={lead.website}
                  className="w-full h-48 bg-white"
                  sandbox="allow-scripts allow-same-origin"
                  title="Website preview"
                />
              </div>
            )}

            {/* Timeline */}
            <div className="space-y-1">
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Timeline</p>
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <Clock className="h-3 w-3" />
                Added {formatDate(lead.createdAt)}
              </div>
              {lead.lastContacted && (
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <Mail className="h-3 w-3" />
                  Last contact {formatDate(lead.lastContacted)}
                </div>
              )}
            </div>

            {/* Follow-ups */}
            {lead.followUps.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Follow-ups</p>
                {lead.followUps.map((f) => (
                  <div key={f.id} className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400 capitalize">{f.type.replace("_", " ")}</span>
                    <span className={cn(f.sentAt ? "text-green-400" : "text-zinc-600")}>
                      {f.sentAt ? `Sent ${formatDate(f.sentAt)}` : `Due ${formatDate(f.scheduledAt)}`}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Notes */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Notes</p>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes..."
                className="text-sm min-h-[80px]"
              />
              <Button
                size="sm"
                variant="secondary"
                onClick={handleSaveNotes}
                disabled={savingNotes || notes === lead.notes}
              >
                {savingNotes ? "Saving..." : "Save notes"}
              </Button>
            </div>
          </div>
        )}

        {activeTab === "email" && (
          <EmailComposer
            lead={lead}
            onSent={(emailData) => {
              onUpdate({
                ...lead,
                status: "CONTACTED",
                lastContacted: new Date(),
                emails: [
                  { id: Date.now().toString(), ...emailData, sentAt: new Date(), type: "OUTREACH" },
                  ...lead.emails,
                ],
              } as Lead);
              setActiveTab("history");
              toast.success("Email sent!");
            }}
          />
        )}

        {activeTab === "history" && (
          <div className="p-5 space-y-3">
            {lead.emails.length === 0 ? (
              <p className="text-center text-zinc-600 py-8 text-sm">No emails sent yet</p>
            ) : (
              lead.emails.map((email) => (
                <div
                  key={email.id}
                  className="rounded-lg border border-zinc-800 p-3 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-300">{email.subject}</span>
                    <span
                      className={cn(
                        "text-[10px] rounded-full px-2 py-0.5",
                        email.type === "FOLLOWUP"
                          ? "bg-blue-900/60 text-blue-300"
                          : "bg-zinc-800 text-zinc-400"
                      )}
                    >
                      {email.type === "FOLLOWUP" ? "Follow-up" : "Outreach"}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">{formatDate(email.sentAt)}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
