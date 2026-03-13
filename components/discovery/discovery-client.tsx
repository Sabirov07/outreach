"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { discoverLeads, saveDiscoveredLeads } from "@/app/actions/discovery";
import {
  Search, Loader2, Globe, Phone, MapPin, Star, Plus,
  CheckCircle, WifiOff, Clock, Sparkles, Layers, MessageSquareOff,
} from "lucide-react";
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
  reviewCount?: number;
  country?: string;
};

type Strategy = "all" | "no_website" | "old_bad" | "new_business";

const STRATEGIES: {
  id: Strategy;
  label: string;
  desc: string;
  icon: React.ReactNode;
  color: string;
  activeColor: string;
}[] = [
  {
    id: "all",
    label: "All results",
    desc: "Show everything, sorted by quality",
    icon: <Layers className="h-3.5 w-3.5" />,
    color: "border-zinc-700 text-zinc-400",
    activeColor: "bg-zinc-800 border-zinc-600 text-zinc-200",
  },
  {
    id: "no_website",
    label: "No website",
    desc: "Zero web presence — easiest sell",
    icon: <WifiOff className="h-3.5 w-3.5" />,
    color: "border-zinc-700 text-zinc-400",
    activeColor: "bg-red-950/60 border-red-800/60 text-red-400",
  },
  {
    id: "old_bad",
    label: "Old / Bad site",
    desc: "Has a site but needs redesign",
    icon: <Clock className="h-3.5 w-3.5" />,
    color: "border-zinc-700 text-zinc-400",
    activeColor: "bg-amber-950/60 border-amber-800/60 text-amber-400",
  },
  {
    id: "new_business",
    label: "New businesses",
    desc: "< 20 reviews — recently opened",
    icon: <MessageSquareOff className="h-3.5 w-3.5" />,
    color: "border-zinc-700 text-zinc-400",
    activeColor: "bg-violet-950/60 border-violet-800/60 text-violet-400",
  },
];

const QUALITY_ORDER: Record<string, number> = {
  NO_WEBSITE: 0, OLD: 1, BAD: 2, GOOD: 3, UNKNOWN: 4,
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
  const [strategy, setStrategy] = useState<Strategy>("no_website");

  const handleSearch = async (q?: string) => {
    const sq = q || query;
    if (!sq.trim()) return;
    setLoading(true);
    setResults([]);
    setSaved(new Set());
    try {
      const leads = await discoverLeads(sq);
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

  const visibleResults = useMemo(() => {
    switch (strategy) {
      case "no_website":
        return results.filter(r => r.websiteQuality === "NO_WEBSITE");
      case "old_bad":
        return results.filter(r => r.websiteQuality === "OLD" || r.websiteQuality === "BAD");
      case "new_business":
        // Show businesses with <20 reviews OR no review count (likely new)
        return results.filter(r => !r.reviewCount || r.reviewCount < 20);
      default:
        return results;
    }
  }, [results, strategy]);

  const handleSaveOne = async (lead: DiscoveredLead) => {
    try {
      await saveDiscoveredLeads([lead]);
      setSaved(p => new Set([...p, lead.placeId]));
      toast.success(`${lead.name} added`);
    } catch { toast.error("Failed to save"); }
  };

  const handleSaveAll = async () => {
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

  const unsavedCount = visibleResults.filter(r => !saved.has(r.placeId)).length;

  // Per-strategy counts
  const counts: Record<Strategy, number> = {
    all: results.length,
    no_website: results.filter(r => r.websiteQuality === "NO_WEBSITE").length,
    old_bad: results.filter(r => r.websiteQuality === "OLD" || r.websiteQuality === "BAD").length,
    new_business: results.filter(r => !r.reviewCount || r.reviewCount < 20).length,
  };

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

        {/* Quick queries */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_QUERIES.map(q => (
            <button key={q} onClick={() => { setQuery(q); handleSearch(q); }}
              className="rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-xs text-zinc-500 hover:border-zinc-600 hover:text-zinc-300 transition-all hover:bg-zinc-800/60">
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Strategy buttons */}
      <div className="border-b border-zinc-800/80 px-5 py-3 bg-zinc-950/80 shrink-0">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600 mb-2.5">Strategy</p>
        <div className="grid grid-cols-4 gap-2">
          {STRATEGIES.map(s => (
            <button key={s.id} onClick={() => setStrategy(s.id)}
              className={cn(
                "flex flex-col items-start gap-1 rounded-xl border px-3 py-2.5 text-left transition-all",
                strategy === s.id ? s.activeColor : "border-zinc-800 text-zinc-600 hover:border-zinc-700 hover:text-zinc-400 bg-zinc-900/40"
              )}>
              <div className="flex items-center justify-between w-full">
                <span className="flex items-center gap-1.5 text-xs font-semibold">
                  {s.icon} {s.label}
                </span>
                {results.length > 0 && (
                  <span className={cn(
                    "text-[11px] font-bold rounded-full px-1.5",
                    strategy === s.id ? "opacity-100" : "opacity-50"
                  )}>
                    {counts[s.id]}
                  </span>
                )}
              </div>
              <span className="text-[10px] leading-tight opacity-60">{s.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Results toolbar */}
      {results.length > 0 && visibleResults.length > 0 && (
        <div className="flex items-center justify-between px-5 py-2 border-b border-zinc-800/60 bg-zinc-950 shrink-0">
          <p className="text-xs text-zinc-500">
            <span className="text-zinc-300 font-medium">{visibleResults.length}</span> results
            {strategy === "new_business" && <span className="text-zinc-600"> · under 20 reviews</span>}
          </p>
          <Button size="sm" variant="outline" onClick={handleSaveAll}
            disabled={savingAll || unsavedCount === 0} className="h-7 text-xs border-zinc-700">
            {savingAll ? <Loader2 className="h-3 w-3 mr-1.5 animate-spin" /> : <Plus className="h-3 w-3 mr-1.5" />}
            Save all ({unsavedCount})
          </Button>
        </div>
      )}

      {/* Results */}
      <div className="flex-1 overflow-y-auto">
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="relative">
              <Globe className="h-10 w-10 text-zinc-800" />
              <Loader2 className="absolute inset-0 h-10 w-10 animate-spin text-blue-500/40" />
            </div>
            <p className="text-sm text-zinc-500">Scanning Google Maps…</p>
            <p className="text-xs text-zinc-700">Detecting website quality for each result</p>
          </div>
        )}

        {!loading && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-center px-8">
            <Search className="h-12 w-12 text-zinc-800" />
            <p className="text-sm font-medium text-zinc-500">Search for companies</p>
            <p className="text-xs text-zinc-700 max-w-xs">
              Pick a strategy above, then search. Results auto-filter to match your target.
            </p>
          </div>
        )}

        {!loading && results.length > 0 && visibleResults.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-center px-8">
            <Sparkles className="h-10 w-10 text-zinc-800" />
            <p className="text-sm text-zinc-500">No matches for this strategy</p>
            <button onClick={() => setStrategy("all")} className="text-xs text-blue-400 hover:underline mt-1">
              Show all {results.length} results →
            </button>
          </div>
        )}

        <div className="divide-y divide-zinc-800/40">
          {visibleResults.map(lead => (
            <div key={lead.placeId} className="flex items-center gap-4 px-5 py-3.5 hover:bg-zinc-900/40 transition-colors">
              {/* Quality badge */}
              <div className="shrink-0 w-24">
                <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium border", getQualityColor(lead.websiteQuality))}>
                  {getQualityLabel(lead.websiteQuality)}
                </span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-zinc-100">{lead.name}</p>
                  {lead.reviewCount !== undefined && lead.reviewCount < 20 && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-violet-950/60 border border-violet-800/40 px-1.5 py-0.5 text-[10px] text-violet-400">
                      <MessageSquareOff className="h-2.5 w-2.5" />
                      {lead.reviewCount} reviews
                    </span>
                  )}
                </div>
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
                      <WifiOff className="h-3 w-3" /> No website
                    </span>
                  )}
                  {lead.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{lead.phone}</span>}
                  {lead.address && <span className="flex items-center gap-1 truncate max-w-[220px]"><MapPin className="h-3 w-3 shrink-0" />{lead.address.slice(0, 45)}</span>}
                  {lead.rating !== undefined && (
                    <span className="flex items-center gap-0.5 text-amber-500/80">
                      <Star className="h-3 w-3" fill="currentColor" />
                      {lead.rating.toFixed(1)}
                      {lead.reviewCount !== undefined && <span className="text-zinc-700 ml-0.5">({lead.reviewCount})</span>}
                    </span>
                  )}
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
