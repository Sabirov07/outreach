"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Dialog, DialogTitle } from "@/components/ui/dialog";
import {
  createTemplate,
  updateTemplate,
  deleteTemplate,
} from "@/app/actions/templates";
import { Plus, Edit2, Trash2, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type Template = {
  id: string;
  name: string;
  language: string;
  subject: string;
  body: string;
  type: string;
};

const LANG_OPTIONS = [
  { value: "pl", label: "Polish" },
  { value: "en", label: "English" },
];

const TYPE_OPTIONS = [
  { value: "outreach", label: "Outreach" },
  { value: "followup", label: "Follow-up" },
];

const emptyForm = {
  name: "",
  language: "pl",
  subject: "",
  body: "",
  type: "outreach",
};

export function TemplatesClient({ initialTemplates }: { initialTemplates: Template[] }) {
  const [templates, setTemplates] = useState(initialTemplates);
  const [selected, setSelected] = useState<Template | null>(templates[0] || null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setForm(emptyForm);
    setEditing(true);
  };

  const openEdit = (t: Template) => {
    setForm({ name: t.name, language: t.language, subject: t.subject, body: t.body, type: t.type });
    setSelected(t);
    setEditing(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.subject || !form.body) {
      toast.error("Fill all fields");
      return;
    }
    setSaving(true);
    try {
      if (selected && editing && templates.find((t) => t.id === selected.id)) {
        const updated = await updateTemplate(selected.id, form);
        setTemplates((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        setSelected(updated);
        toast.success("Template updated");
      } else {
        const created = await createTemplate(form);
        setTemplates((prev) => [...prev, created]);
        setSelected(created);
        toast.success("Template created");
      }
      setEditing(false);
    } catch {
      toast.error("Failed to save template");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this template?")) return;
    await deleteTemplate(id);
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    if (selected?.id === id) setSelected(templates.find((t) => t.id !== id) || null);
    toast.success("Deleted");
  };

  return (
    <div className="flex h-full">
      {/* Sidebar list */}
      <div className="w-64 border-r border-zinc-800 flex flex-col">
        <div className="p-3 border-b border-zinc-800">
          <Button size="sm" className="w-full" onClick={openNew}>
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            New Template
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {templates.length === 0 && (
            <p className="text-center text-xs text-zinc-600 py-8">No templates yet</p>
          )}
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelected(t)}
              className={cn(
                "w-full text-left px-3 py-2.5 border-b border-zinc-800/50 transition-colors group",
                selected?.id === t.id ? "bg-zinc-800" : "hover:bg-zinc-900/60"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-200 truncate">{t.name}</span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={(e) => { e.stopPropagation(); openEdit(t); }}
                    className="p-0.5 text-zinc-500 hover:text-zinc-300"
                  >
                    <Edit2 className="h-3 w-3" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(t.id); }}
                    className="p-0.5 text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] text-zinc-600 uppercase">{t.language}</span>
                <span className="text-[10px] text-zinc-700">·</span>
                <span className="text-[10px] text-zinc-600 capitalize">{t.type}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div className="flex-1 overflow-y-auto p-6">
        {selected ? (
          <div className="max-w-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">{selected.name}</h2>
              <Button size="sm" variant="outline" onClick={() => openEdit(selected)}>
                <Edit2 className="h-3.5 w-3.5 mr-1.5" />
                Edit
              </Button>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-zinc-500 mb-1">Subject</p>
                <p className="text-sm text-zinc-200 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2">
                  {selected.subject}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 mb-1">Body</p>
                <pre className="text-sm text-zinc-200 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 whitespace-pre-wrap font-sans leading-relaxed">
                  {selected.body}
                </pre>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <FileText className="h-10 w-10 text-zinc-800 mx-auto mb-3" />
              <p className="text-sm text-zinc-600">Select a template to preview</p>
            </div>
          </div>
        )}
      </div>

      {/* Edit dialog */}
      <Dialog open={editing} onClose={() => setEditing(false)} className="max-w-2xl">
        <DialogTitle>{selected && templates.find((t) => t.id === selected.id) ? "Edit Template" : "New Template"}</DialogTitle>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1">
              <label className="text-xs text-zinc-400 mb-1 block">Name</label>
              <Input
                autoFocus
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Template name"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 mb-1 block">Language</label>
              <Select
                options={LANG_OPTIONS}
                value={form.language}
                onChange={(e) => setForm((f) => ({ ...f, language: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 mb-1 block">Type</label>
              <Select
                options={TYPE_OPTIONS}
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Subject</label>
            <Input
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              placeholder="Email subject"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">
              Body{" "}
              <span className="text-zinc-600">
                (use [Nazwa firmy] or [Company Name] as placeholder)
              </span>
            </label>
            <Textarea
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              placeholder="Email body..."
              className="min-h-[240px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save Template"}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
