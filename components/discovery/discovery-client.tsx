"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { discoverLeads, saveDiscoveredLeads } from "@/app/actions/discovery";
import { Search, Loader2, Globe, Phone, MapPin, Star, Plus, CheckCircle, Sparkles, AlertTriangle } from "lucide-react";
import { cn, getQualityColor, getQualityLabel } from "@/lib/utils";
import { toast } from "sonner";

type DiscoveredLead = {
  placeId: string;
  name: string;
  website?: string;
  websiteQuality: string;
  phone?: string;
  address?: string;
  rating?: number;
  country?: string;
};

// Lower = higher priority (shown first)
const QUALITY_ORDER: Record<string, number> = {
  NO_WEBSITE: 0,
  OLD: 1,
  BAD: 2,
  GOOD: 3,
  UNKNOWN: 4,
};

const QUICK_QUERIES = [
  "restauracja warszawa",
  "dentysta kraków",
  "firma budowlana poznań",
  "fryzjer wrocław",
  "mechanik gdańsk",
  "hotel łódź",
  "kancelaria prawna warszawa",
  "sklep meblowy katowice",
];

export function DiscoveryClient() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<DiscoveredLead[]>([]);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [savingAll, setSavingAll] = useState(false);
  const [priorityOnly, setPriorityOnly] = useState(true); // default: show only no/old/bad

  const handleSearch = async (q?: string) => {
    const sq = q || query;
    if (!sq.trim()) return;
    setLoading(true);
    setResults([]);
    setSaved(new Set());
    try {
      const leads = await discoverLeads(sq);
      // Sort: NO_WEBSITE → OLD → BAD → GOOD
      const sorted = [...leads].sort(
        (a, b) => (QUALITY_ORDER[a.websiteQuality] ?? 99) - (QUALITY_ORDER[b.websiteQuality] ?? 99)
      );
      setResults(sorted);
      if (!leads.length) toast.info("No results found");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Discovery failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOne = async (lead: DiscoveredLead) => {
    try {
      await saveDiscoveredLeads([lead]);
      setSaved(p => new Set([...p, lead.placeId]));
      toast.success(`${lead.name} added`);
    } catch { toast.error("Failed to save"); }
  };

  const handleSaveVisible = async () => {
    const unsaved = visibleResults.filter(r => !saved.has(r.placeId));
    if (!unsaved.length) return;
    setSavingAll(true);
    try {
      await saveDiscoveredLeads(unsaved);
      setSaved(p => new Set([...p, ...unsaved.map(r => r.placeId)]));
      toast.success(`${unsaved.length} leads saved`);
    } catch { toast.error("Failed"); }
    finally { setSavingAll(false); }
  };

  const visibleResults = useMemo(() =>
    priorityOnly
      ? results.filter(r => r.websiteQuality !== "GOOD")
      : results,
    [results, priorityOnly]
  );

  const noWebsiteCount = results.filter(r => r.websiteQuality === "NO_WEBSITE").length;
  const oldBadCount = results.filter(r => r.websiteQuality === "OLD" || r.websiteQuality === "BAD").length;
  const goodCount = results.filter(r => r.websiteQuality === "GOOD").length;

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="border-b border-zinc-800/80 px-5 py-4 space-y-3 bg-zinc-950 shrink-0">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-600 pointer-events-none" />
            <Input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSearch()}
              placeholder="restauracja warszawa, dentysta kraków, firma budowlana…"
              className="pl-10 h-10 text-sm"
              autoFocus
            />
          </div>
          <Button onClick={() => handleSearch()} disabled={loading || !query.trim()}
            className="h-10 px-6 bg-white text-zinc-900 hover:bg-zinc-100 font-semibold text-sm shrink-0">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_QUERIES.map(q => (
            <button key={q} onClick={() => { setQuery(q); handleSearch(q); }}
              className="rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-xs text-zinc-500 hover:border-zinc-600 hover:text-zinc-300 transition-all hover:bg-zinc-800/60">
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Results header */}
      {results.length > 0 && (
        <div className="flex items-center justify-between px-5 py-2.5 border-b border-zinc-800/60 bg-zinc-950 shrink-0 gap-3">
          {/* Stats */}
          <div className="flex items-center gap-3 text-xs">
            {noWebsiteCount > 0 && (
              <span className="flex items-center gap-1.5 font-medium text-red-400">
                <AlertTriangle className="h-3 w-3" />
                {noWebsiteCount} no website
              </span>
            )}
            {oldBadCount > 0 && (
              <span className="flex items-center gap-1.5 font-medium text-amber-400">
                <Sparkles className="h-3 w-3" />
                {oldBadCount} old/bad
              </span>
            )}
            {goodCount > 0 && (
              <span className="text-zinc-600">{goodCount} good</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Priority filter toggle */}
            <button
              onClick={() => setPriorityOnly(v => !v)}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-all",
                priorityOnly
                  ? "bg-amber-950/60 border-amber-800/60 text-amber-400"
                  : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-zinc-300"
              )}
            >
              <AlertTriangle className="h-3 w-3" />
              {priorityOnly ? "Showing priority only" : "Show priority only"}
            </button>

            <Button size="sm" variant="outline" onClick={handleSaveVisible}
              disabled={savingAll || visibleResults.every(r => saved.has(r.placeId))}
              className="h-7 text-xs border-zinc-700">
              {savingAll ? <Loader2 className="h-3 w-3 mr-1.5 animate-spin" /> : <Plus className="h-3 w-3 mr-1.5" />}
              Save {visibleResults.filter(r => !saved.has(r.placeId)).length}
            </Button>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="relative">
              <Globe className="h-10 w-10 text-zinc-800" />
              <Loader2 className="absolute inset-0 h-10 w-10 animate-spin text-blue-500/40" />
            </div>
            <p className="text-sm text-zinc-600">Scanning Google Maps…</p>
            <p className="text-xs text-zinc-700">Detecting website quality for each business</p>
          </div>
        )}

        {!loading && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-center px-8">
            <Search className="h-12 w-12 text-zinc-800" />
            <p className="text-sm font-medium text-zinc-500">Find companies to contact</p>
            <p className="text-xs text-zinc-700 max-w-xs">
              Results are auto-sorted — businesses with <span className="text-red-400">no website</span> and <span className="text-amber-400">old/bad sites</span> appear first.
            </p>
          </div>
        )}

        {!loading && results.length > 0 && visibleResults.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-center px-8">
            <CheckCircle className="h-10 w-10 text-zinc-800" />
            <p className="text-sm text-zinc-500">All results have good websites</p>
            <button onClick={() => setPriorityOnly(false)} className="text-xs text-blue-400 hover:underline mt-1">
              Show all {results.length} results anyway →
            </button>
          </div>
        )}

        <div className="divide-y divide-zinc-800/40">
          {visibleResults.map(lead => (
            <div key={lead.placeId} className="flex items-center gap-4 px-5 py-3.5 hover:bg-zinc-900/40 transition-colors">
              <div className="shrink-0 w-24">
                <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium border", getQualityColor(lead.websiteQuality))}>
                  {getQualityLabel(lead.websiteQuality)}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-zinc-100">{lead.name}</p>
                <div className="flex items-center flex-wrap gap-x-3 gap-y-0.5 mt-0.5 text-xs text-zinc-600">
                  {lead.website ? (
                    <a href={lead.website} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1 text-blue-400 hover:underline truncate max-w-[200px]"
                      onClick={e => e.stopPropagation()}>
                      <Globe className="h-3 w-3 shrink-0" />
                      {lead.website.replace(/^https?:\/\//, "").slice(0, 32)}
                    </a>
                  ) : (
                    <span className="flex items-center gap-1 text-red-500/70 font-medium">
                      <Globe className="h-3 w-3" /> No website
                    </span>
                  )}
                  {lead.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{lead.phone}</span>}
                  {lead.address && <span className="flex items-center gap-1 truncate max-w-[220px]"><MapPin className="h-3 w-3 shrink-0" />{lead.address.slice(0, 45)}</span>}
                  {lead.rating && <span className="flex items-center gap-0.5 text-amber-500/80"><Star className="h-3 w-3" fill="currentColor" />{lead.rating.toFixed(1)}</span>}
                </div>
              </div>

              {saved.has(lead.placeId) ? (
                <div className="flex items-center gap-1.5 text-xs text-emerald-400 shrink-0">
                  <CheckCircle className="h-4 w-4" /> Saved
                </div>
              ) : (
                <button onClick={() => handleSaveOne(lead)}
                  className="shrink-0 flex items-center gap-1 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-400 hover:border-zinc-500 hover:text-zinc-200 transition-colors bg-zinc-900/60">
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
