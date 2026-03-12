"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { generateEmail, sendLeadEmail } from "@/app/actions/email";
import { getTemplates } from "@/app/actions/templates";
import { Zap, Send, ChevronDown, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Lead = {
  id: string;
  companyName: string;
  email: string | null;
  websiteQuality: string;
  industry: string | null;
  country: string | null;
};

type Template = {
  id: string;
  name: string;
  subject: string;
  body: string;
};

export function EmailComposer({
  lead,
  onSent,
}: {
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

  // Keyboard shortcut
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
      toast.error("Failed to generate email. Check your OpenAI API key.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSend = async () => {
    if (!lead.email) {
      toast.error("No email address for this lead");
      return;
    }
    if (!subject || !body) {
      toast.error("Subject and body required");
      return;
    }
    setSending(true);
    try {
      await sendLeadEmail(lead.id, subject, body);
      onSent({ subject, body });
    } catch (err) {
      toast.error("Failed to send email. Check your Resend API key.");
    } finally {
      setSending(false);
    }
  };

  const applyTemplate = (template: Template) => {
    setSubject(template.subject.replace("[Nazwa firmy]", lead.companyName).replace("[Company Name]", lead.companyName));
    setBody(template.body.replace(/\[Nazwa firmy\]/g, lead.companyName).replace(/\[Company Name\]/g, lead.companyName));
    setShowTemplates(false);
  };

  return (
    <div className="flex flex-col h-full p-5 space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          onClick={handleGenerate}
          disabled={generating}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          {generating ? (
            <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
          ) : (
            <Zap className="h-3.5 w-3.5 mr-1" />
          )}
          {generating ? "Generating..." : "AI Generate"}
          <kbd className="ml-1 text-[10px] opacity-60">E</kbd>
        </Button>

        {templates.length > 0 && (
          <div className="relative">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowTemplates(!showTemplates)}
            >
              Templates
              <ChevronDown className="h-3 w-3 ml-1" />
            </Button>
            {showTemplates && (
              <div className="absolute top-full left-0 mt-1 w-56 rounded-md border border-zinc-700 bg-zinc-900 shadow-xl z-10">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => applyTemplate(t)}
                    className="w-full px-3 py-2 text-left text-xs text-zinc-300 hover:bg-zinc-800 transition-colors first:rounded-t-md last:rounded-b-md"
                  >
                    <span className="font-medium">{t.name}</span>
                    <span className="block text-zinc-600 truncate">{t.subject}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* To */}
      <div>
        <label className="text-xs text-zinc-500 mb-1 block">To</label>
        <div className="flex h-9 items-center rounded-md border border-zinc-700 bg-zinc-900 px-3 text-sm text-zinc-300">
          {lead.email || <span className="text-red-400 text-xs">⚠ No email address</span>}
        </div>
      </div>

      {/* Subject */}
      <div>
        <label className="text-xs text-zinc-500 mb-1 block">Subject</label>
        <Input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Email subject..."
        />
      </div>

      {/* Body */}
      <div className="flex-1">
        <label className="text-xs text-zinc-500 mb-1 block">Message</label>
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Email body..."
          className="min-h-[200px] h-full"
        />
      </div>

      {/* Send */}
      <Button
        onClick={handleSend}
        disabled={sending || !subject || !body || !lead.email}
        className="bg-blue-600 hover:bg-blue-700 text-white w-full"
      >
        {sending ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : (
          <Send className="h-4 w-4 mr-2" />
        )}
        {sending ? "Sending..." : "Send Email"}
        <kbd className="ml-2 text-[10px] opacity-50">⌘↵</kbd>
      </Button>
    </div>
  );
}
