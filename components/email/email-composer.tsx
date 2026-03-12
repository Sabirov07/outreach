"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { generateEmail, sendLeadEmail } from "@/app/actions/email";
import { getTemplates } from "@/app/actions/templates";
import { Zap, Send, ChevronDown, Loader2, AlertCircle } from "lucide-react";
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
  const [showTemplates, setShowTemplates] = useState(false);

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
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
      onSent({ subject, body });
    } catch {
      toast.error("Failed to send. Check Resend API key.");
    } finally {
      setSending(false);
    }
  };

  const applyTemplate = (t: Template) => {
    setSubject(t.subject.replace(/\[Nazwa firmy\]/g, lead.companyName).replace(/\[Company Name\]/g, lead.companyName));
    setBody(t.body.replace(/\[Nazwa firmy\]/g, lead.companyName).replace(/\[Company Name\]/g, lead.companyName));
    setShowTemplates(false);
  };

  const canSend = !!subject && !!body && !!lead.email;

  return (
    <div className="flex flex-col h-full p-5 gap-4">
      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button onClick={handleGenerate} disabled={generating}
          className="bg-violet-600 hover:bg-violet-700 text-white h-8 text-xs font-semibold">
          {generating
            ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
            : <Zap className="h-3.5 w-3.5 mr-1.5" />}
          {generating ? "Generating…" : "AI Generate"}
          {!generating && <kbd className="ml-2 text-[9px] opacity-50">E</kbd>}
        </Button>

        {templates.length > 0 && (
          <div className="relative">
            <button onClick={() => setShowTemplates(v => !v)}
              className="flex items-center gap-1.5 h-8 px-3 rounded-md border border-zinc-700 text-xs text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-colors">
              Templates <ChevronDown className="h-3 w-3" />
            </button>
            {showTemplates && (
              <div className="absolute top-full left-0 mt-1 w-60 rounded-xl border border-zinc-700/80 bg-zinc-900 shadow-2xl z-20 overflow-hidden">
                {templates.map(t => (
                  <button key={t.id} onClick={() => applyTemplate(t)}
                    className="w-full px-3 py-2.5 text-left hover:bg-zinc-800 transition-colors border-b border-zinc-800/60 last:border-0">
                    <span className="block text-xs font-medium text-zinc-200">{t.name}</span>
                    <span className="block text-[11px] text-zinc-600 truncate mt-0.5">{t.subject}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* To field */}
      <div className="rounded-xl border border-zinc-800/80 overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-2.5 border-b border-zinc-800/60 bg-zinc-900/40">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600 w-12">To</span>
          {lead.email
            ? <span className="text-sm text-zinc-300 font-mono">{lead.email}</span>
            : <span className="flex items-center gap-1.5 text-xs text-red-400"><AlertCircle className="h-3.5 w-3.5" /> No email address for this lead</span>
          }
        </div>
        <div className="flex items-center gap-3 px-4 py-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600 w-12">Subject</span>
          <input
            value={subject}
            onChange={e => setSubject(e.target.value)}
            placeholder="Email subject…"
            className="flex-1 bg-transparent py-2.5 text-sm text-zinc-200 placeholder:text-zinc-700 focus:outline-none"
          />
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 rounded-xl border border-zinc-800/80 overflow-hidden flex flex-col">
        <Textarea
          value={body}
          onChange={e => setBody(e.target.value)}
          placeholder="Write or generate email body…"
          className="flex-1 border-0 rounded-none bg-zinc-900/20 text-sm resize-none p-4 min-h-[180px] focus-visible:ring-0"
        />
      </div>

      {/* Send */}
      <Button onClick={handleSend} disabled={sending || !canSend}
        className={`w-full h-10 text-sm font-semibold transition-colors ${canSend ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-zinc-800 text-zinc-600"}`}>
        {sending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
        {sending ? "Sending…" : "Send Email"}
        {canSend && <kbd className="ml-2 text-[10px] opacity-50">⌘↵</kbd>}
      </Button>
    </div>
  );
}
