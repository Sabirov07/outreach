"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { generateEmail, sendLeadEmail } from "@/app/actions/email";
import { getTemplates } from "@/app/actions/templates";
import { Send, Loader2, Check, Copy, Zap, Mail, X } from "lucide-react";
import { toast } from "sonner";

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
    } catch {
      toast.error("Failed to generate. Check OpenAI API key.");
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
    } catch {
      toast.error("Failed to send. Check Resend API key.");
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
        <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
          <Check className="h-8 w-8 text-green-500" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-white">Email Sent!</h3>
          <p className="text-sm text-zinc-500 mt-1">Your email has been delivered to {lead.email}</p>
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
      <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-blue-400" />
            <span className="text-sm font-medium text-white">Send Email</span>
          </div>
          {lead.email ? (
            <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded">{lead.email}</span>
          ) : (
            <span className="text-xs text-red-400">No email</span>
          )}
        </div>
      </div>

      {/* Quick Templates */}
      <div className="px-4 py-3 border-b border-zinc-800">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-600 mb-2">Quick Templates</p>
        <div className="flex flex-wrap gap-2">
          {templates.slice(0, 4).map((t) => (
            <button
              key={t.id}
              onClick={() => applyTemplate(t)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-700 bg-zinc-800/50 text-zinc-300 hover:bg-zinc-700 hover:border-zinc-600 transition-colors"
            >
              {t.name}
            </button>
          ))}
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-violet-600/20 border border-violet-500/30 text-violet-400 hover:bg-violet-600/30 transition-colors flex items-center gap-1.5"
          >
            {generating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Zap className="h-3 w-3" />}
            AI Generate
          </button>
        </div>
      </div>

      {/* Subject */}
      <div className="px-4 py-3 border-b border-zinc-800">
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Email subject..."
          className="w-full bg-transparent text-sm text-white placeholder:text-zinc-600 focus:outline-none"
        />
      </div>

      {/* Body */}
      <div className="flex-1 p-4">
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your email body..."
          className="h-full min-h-[200px] bg-zinc-900/50 border-zinc-800 text-sm resize-none focus:ring-0 focus:border-zinc-700"
        />
      </div>

      {/* Send Button */}
      <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-900/50">
        <Button
          onClick={handleSend}
          disabled={sending || !canSend}
          className="w-full h-11 text-sm font-semibold bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-800 disabled:text-zinc-600"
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
