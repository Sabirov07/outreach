"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { generateEmail, sendLeadEmail } from "@/app/actions/email";
import { getTemplates } from "@/app/actions/templates";
import { Send, Loader2, Check, Copy, Zap, Mail, X } from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/client-errors";

type Lead = {
  id: string;
  companyName: string;
  email: string | null;
  websiteQuality: string;
  industry: string | null;
  country: string | null;
};

type Template = { id: string; name: string; subject: string; body: string };

export function EmailComposer({ lead, onSent }: {
  lead: Lead;
  onSent: (data: { subject: string; body: string }) => void;
}) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [showTemplates, setShowTemplates] = useState(true);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    getTemplates().then(setTemplates);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && subject && body) {
        e.preventDefault();
        handleSend();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [subject, body]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const result = await generateEmail(lead.id);
      setSubject(result.subject);
      setBody(result.body);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to generate. Check OpenAI API key."));
    } finally {
      setGenerating(false);
    }
  };

  const handleSend = async () => {
    if (!lead.email) { toast.error("No email address"); return; }
    if (!subject || !body) { toast.error("Subject and body required"); return; }
    setSending(true);
    try {
      await sendLeadEmail(lead.id, subject, body);
      setSent(true);
      onSent({ subject, body });
      toast.success("Email sent successfully!");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to send. Check Resend API key."));
    } finally {
      setSending(false);
    }
  };

  const applyTemplate = (t: Template) => {
    const companyName = lead.companyName;
    setSubject(t.subject.replace(/\[Nazwa firmy\]/g, companyName).replace(/\[Company Name\]/g, companyName));
    setBody(t.body.replace(/\[Nazwa firmy\]/g, companyName).replace(/\[Company Name\]/g, companyName));
  };

  const canSend = !!subject && !!body && !!lead.email;

  if (sent) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-8">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
          <Check className="h-8 w-8 text-emerald-600" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-slate-900">Email Sent!</h3>
          <p className="text-sm text-slate-500 mt-1">Your email has been delivered to {lead.email}</p>
        </div>
        <Button onClick={() => setSent(false)} variant="outline" className="mt-4">
          Send Another Email
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-emerald-600" />
            <span className="text-sm font-medium text-slate-900">Send Email</span>
          </div>
          {lead.email ? (
            <span className="text-xs text-slate-500 bg-white border border-slate-200 px-2 py-1 rounded">{lead.email}</span>
          ) : (
            <span className="text-xs text-rose-500">No email</span>
          )}
        </div>
      </div>

      {/* Quick Templates */}
      <div className="px-4 py-3 border-b border-slate-200">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Quick Templates</p>
        <div className="flex flex-wrap gap-2">
          {templates.slice(0, 4).map((t) => (
            <button
              key={t.id}
              onClick={() => applyTemplate(t)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors"
            >
              {t.name}
            </button>
          ))}
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-violet-50 border border-violet-200 text-violet-700 hover:bg-violet-100 transition-colors flex items-center gap-1.5"
          >
            {generating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Zap className="h-3 w-3" />}
            AI Generate
          </button>
        </div>
      </div>

      {/* Subject */}
      <div className="px-4 py-3 border-b border-slate-200">
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Email subject..."
          className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      {/* Body */}
      <div className="flex-1 p-4">
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your email body..."
          className="h-full min-h-[200px] text-sm resize-none"
        />
      </div>

      {/* Send Button */}
      <div className="px-4 py-3 border-t border-slate-200 bg-slate-50">
        <Button
          onClick={handleSend}
          disabled={sending || !canSend}
          className="w-full h-11 text-sm font-semibold disabled:bg-slate-200 disabled:text-slate-400"
        >
          {sending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="h-4 w-4 mr-2" />
              Send Email to {lead.email || "Unknown"}
            </>
          )}
        </Button>
        {!lead.email && (
          <p className="text-xs text-red-400 text-center mt-2">Add an email address to send</p>
        )}
      </div>
    </div>
  );
}
