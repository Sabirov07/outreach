"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Dialog, DialogTitle } from "@/components/ui/dialog";
import { createTemplate, updateTemplate, deleteTemplate } from "@/app/actions/templates";
import { Plus, Edit2, Trash2, FileText, Mail, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/client-errors";

type Template = {
  id: string;
  name: string;
  language: string;
  subject: string;
  body: string;
  type: string;
};

const LANG_OPTIONS = [
  { value: "en", label: "🇬🇧 English" },
  { value: "pl", label: "🇵🇱 Polish" },
];

const TYPE_OPTIONS = [
  { value: "outreach", label: "Outreach" },
  { value: "followup", label: "Follow-up" },
];

const emptyForm = { name: "", language: "en", subject: "", body: "", type: "outreach" };

export function TemplatesClient({ initialTemplates }: { initialTemplates: Template[] }) {
  const [templates, setTemplates] = useState(initialTemplates);
  const [selected, setSelected] = useState<Template | null>(templates[0] || null);
  const [editTarget, setEditTarget] = useState<Template | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const openNew = () => { setForm(emptyForm); setEditTarget(null); setShowNew(true); };
  const openEdit = (t: Template) => { setForm({ name: t.name, language: t.language, subject: t.subject, body: t.body, type: t.type }); setEditTarget(t); setShowNew(true); };

  const handleSave = async () => {
    if (!form.name || !form.subject || !form.body) { toast.error("Fill all fields"); return; }
    setSaving(true);
    try {
      if (editTarget) {
        const updated = await updateTemplate(editTarget.id, form);
        setTemplates(prev => prev.map(t => t.id === updated.id ? updated : t));
        setSelected(updated);
        toast.success("Template updated");
      } else {
        const created = await createTemplate(form);
        setTemplates(prev => [...prev, created]);
        setSelected(created);
        toast.success("Template created");
      }
      setShowNew(false);
    } catch (err) { toast.error(getErrorMessage(err, "Failed to save")); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this template?")) return;
    try {
      await deleteTemplate(id);
      setTemplates(prev => prev.filter(t => t.id !== id));
      if (selected?.id === id) setSelected(templates.find(t => t.id !== id) || null);
      toast.success("Deleted");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete"));
    }
  };

  const typeIcon = (type: string) => type === "followup"
    ? <Mail className="h-3 w-3 text-blue-500" />
    : <Globe className="h-3 w-3 text-emerald-500" />;

  return (
    <div className="flex h-full bg-[#f6f7f9]">
      {/* Sidebar */}
      <div className="w-72 shrink-0 border-r border-slate-200 flex flex-col bg-white">
        <div className="p-3 border-b border-slate-200">
          <Button size="sm" onClick={openNew} className="w-full font-medium">
            <Plus className="h-3.5 w-3.5 mr-1.5" /> New Template
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto py-1">
          {templates.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <FileText className="h-8 w-8 text-slate-300 mb-2" />
              <p className="text-xs text-slate-400">No templates yet</p>
            </div>
          )}
          {templates.map(t => (
            <div
              key={t.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelected(t)}
              onKeyDown={e => e.key === "Enter" && setSelected(t)}
              className={cn(
                "group relative mx-2 mb-0.5 rounded-lg px-3 py-2.5 cursor-pointer transition-colors",
                selected?.id === t.id ? "bg-slate-100" : "hover:bg-slate-50"
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  {typeIcon(t.type)}
                  <span className="text-sm font-medium text-slate-800 truncate">{t.name}</span>
                </div>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2">
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={e => { e.stopPropagation(); openEdit(t); }}
                    onKeyDown={e => e.key === "Enter" && (e.stopPropagation(), openEdit(t))}
                    className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    <Edit2 className="h-3 w-3" />
                  </span>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={e => { e.stopPropagation(); handleDelete(t.id); }}
                    onKeyDown={e => e.key === "Enter" && (e.stopPropagation(), handleDelete(t.id))}
                    className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <span className={cn("text-[10px] font-medium uppercase tracking-wide", t.language === "pl" ? "text-amber-600" : "text-sky-600")}>
                  {t.language}
                </span>
                <span className="text-slate-300">·</span>
                <span className="text-[10px] text-slate-400 capitalize">{t.type}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div className="flex-1 overflow-y-auto bg-[#f6f7f9]">
        {selected ? (
          <div className="max-w-2xl mx-auto p-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {typeIcon(selected.type)}
                  <h2 className="text-lg font-semibold text-slate-900">{selected.name}</h2>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="uppercase tracking-wide">{selected.language === "pl" ? "🇵🇱 Polish" : "🇬🇧 English"}</span>
                  <span>·</span>
                  <span className="capitalize">{selected.type}</span>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => openEdit(selected)}>
                <Edit2 className="h-3.5 w-3.5 mr-1.5" /> Edit
              </Button>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50">
                  <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Subject</p>
                </div>
                <div className="px-4 py-3">
                  <p className="text-sm text-slate-800">{selected.subject}</p>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50">
                  <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Body</p>
                </div>
                <div className="px-4 py-4">
                  <pre className="text-sm text-slate-600 whitespace-pre-wrap font-sans leading-relaxed">{selected.body}</pre>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-400">
              Use <code className="text-slate-500">[Company Name]</code> as a placeholder — auto-replaced when sending.
            </p>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <FileText className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-400">Select a template to preview</p>
            </div>
          </div>
        )}
      </div>

      {/* Edit/New Dialog */}
      <Dialog open={showNew} onClose={() => setShowNew(false)} className="max-w-2xl">
        <DialogTitle>{editTarget ? "Edit Template" : "New Template"}</DialogTitle>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1">
              <label className="text-xs text-slate-500 mb-1.5 block font-medium">Name</label>
              <Input autoFocus value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Template name" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block font-medium">Language</label>
              <Select options={LANG_OPTIONS} value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block font-medium">Type</label>
              <Select options={TYPE_OPTIONS} value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1.5 block font-medium">Subject</label>
            <Input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} placeholder="Email subject" />
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1.5 block font-medium">Body</label>
            <Textarea value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} placeholder="Email body..." className="min-h-[220px]" />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={() => setShowNew(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save Template"}</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
