"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { discoverLeads, saveDiscoveredLeads, getDiscoveryUsage } from "@/app/actions/discovery";
import type { PlacesUsage } from "@/lib/usage";
import {
  Search, Loader2, Globe, Phone, MapPin, Star, Plus,
  CheckCircle, WifiOff, Clock, Sparkles, Layers, MessageSquareOff,
  Map, MessageCircle, Gauge, AlertTriangle, Briefcase,
} from "lucide-react";
import { cn, getQualityColor, getQualityLabel } from "@/lib/utils";
import { DEFAULT_SEARCH_PLACE } from "@/lib/search-defaults";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/client-errors";

type DiscoveredLead = {
  placeId: string;
  name: string;
  website?: string;
  websiteQuality: string;
  phone?: string;
  phoneIntl?: string;
  address?: string;
  rating?: number;
  reviewCount?: number;
  country?: string;
  industry?: string;
  noWebsiteScore?: number;
  businessStatus?: string;
};

type Strategy = "all" | "no_website" | "old_bad" | "new_business";

/** Google Maps URL that opens the exact place (deep-links to the app on mobile). */
function mapsUrl(lead: DiscoveredLead): string {
  const query = encodeURIComponent(lead.name + (lead.address ? ` ${lead.address}` : ""));
  return `https://www.google.com/maps/search/?api=1&query=${query}&query_place_id=${lead.placeId}`;
}

/** wa.me click-to-chat link. Prefers the international number so the country code is correct. */
function whatsappUrl(lead: DiscoveredLead): string | null {
  const raw = lead.phoneIntl || lead.phone;
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}`;
}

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
    color: "border-slate-200 text-slate-500",
    activeColor: "bg-slate-100 border-slate-300 text-slate-700",
  },
  {
    id: "no_website",
    label: "No website",
    desc: "Zero web presence — easiest sell",
    icon: <WifiOff className="h-3.5 w-3.5" />,
    color: "border-slate-200 text-slate-500",
    activeColor: "bg-rose-50 border-rose-200 text-rose-700",
  },
  {
    id: "old_bad",
    label: "Old / Bad site",
    desc: "Has a site but needs redesign",
    icon: <Clock className="h-3.5 w-3.5" />,
    color: "border-slate-200 text-slate-500",
    activeColor: "bg-amber-50 border-amber-200 text-amber-700",
  },
  {
    id: "new_business",
    label: "New businesses",
    desc: "< 20 reviews — recently opened",
    icon: <MessageSquareOff className="h-3.5 w-3.5" />,
    color: "border-slate-200 text-slate-500",
    activeColor: "bg-violet-50 border-violet-200 text-violet-700",
  },
];

const QUALITY_ORDER: Record<string, number> = {
  NO_WEBSITE: 0, OLD: 1, BAD: 2, GOOD: 3, UNKNOWN: 4,
};

const QUICK_QUERIES = [
  `restaurant ${DEFAULT_SEARCH_PLACE}`,
  `dentist ${DEFAULT_SEARCH_PLACE}`,
  `construction company ${DEFAULT_SEARCH_PLACE}`,
  `hairdresser ${DEFAULT_SEARCH_PLACE}`,
  `mechanic ${DEFAULT_SEARCH_PLACE}`,
  `hotel ${DEFAULT_SEARCH_PLACE}`,
  `law firm ${DEFAULT_SEARCH_PLACE}`,
  `furniture store ${DEFAULT_SEARCH_PLACE}`,
];

export function DiscoveryClient() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<DiscoveredLead[]>([]);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [savingAll, setSavingAll] = useState(false);
  const [strategy, setStrategy] = useState<Strategy>("no_website");
  const [usage, setUsage] = useState<PlacesUsage | null>(null);

  // Load this month's API usage on mount so the quota meter is accurate.
  useEffect(() => {
    getDiscoveryUsage().then(setUsage).catch(() => {});
  }, []);

  const notifyUsage = (u: PlacesUsage) => {
    if (u.level === "overage") {
      toast.warning(
        `Free quota used up — now paying. ${u.remainingTotal} searches left (~$${u.costSoFar.toFixed(2)} spent this month).`
      );
    } else if (u.level === "warn") {
      toast.warning(`${u.remainingFree} free searches left this month.`);
    }
  };

  const handleSearch = async (q?: string) => {
    const sq = q || query;
    if (!sq.trim()) return;
    // Hard stop before spending past the free tier + $5 overage.
    if (usage && usage.level === "blocked") {
      toast.error(`Monthly search budget reached (${usage.hardCap}). Resets on the 1st.`);
      return;
    }
    setLoading(true);
    setResults([]);
    setSaved(new Set());
    try {
      const { results: leads, usage: updated, cached } = await discoverLeads(sq);
      const sorted = [...leads].sort(
        (a, b) => (QUALITY_ORDER[a.websiteQuality] ?? 99) - (QUALITY_ORDER[b.websiteQuality] ?? 99)
      );
      setResults(sorted);
      setUsage(updated);
      if (cached) {
        toast.success("Loaded from cache — no API token used", { icon: "💾" });
      } else {
        notifyUsage(updated);
      }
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
        return results
          .filter(r => r.websiteQuality === "NO_WEBSITE")
          .sort((a, b) => (b.noWebsiteScore ?? 0) - (a.noWebsiteScore ?? 0));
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
    } catch (err) { toast.error(getErrorMessage(err, "Failed to save")); }
  };

  const handleSaveAll = async () => {
    const unsaved = visibleResults.filter(r => !saved.has(r.placeId));
    if (!unsaved.length) return;
    setSavingAll(true);
    try {
      await saveDiscoveredLeads(unsaved);
      setSaved(p => new Set([...p, ...unsaved.map(r => r.placeId)]));
      toast.success(`${unsaved.length} leads saved`);
    } catch (err) { toast.error(getErrorMessage(err, "Failed")); }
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
    <div className="flex flex-col h-full bg-[#f6f7f9]">
      {/* Search */}
      <div className="border-b border-slate-200 px-6 py-4 space-y-3 bg-white shrink-0">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
            <Input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSearch()}
              placeholder={`restaurant ${DEFAULT_SEARCH_PLACE}, dentist ${DEFAULT_SEARCH_PLACE}, construction company...`}
              className="pl-10 h-10 text-sm"
              autoFocus
            />
          </div>
          <Button onClick={() => handleSearch()} disabled={loading || !query.trim() || usage?.level === "blocked"}
            className="h-10 px-6 font-semibold text-sm shrink-0">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
          </Button>
        </div>

        {/* API quota meter */}
        {usage && <UsageMeter usage={usage} />}

        {/* Quick queries */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_QUERIES.map(q => (
            <button key={q} onClick={() => { setQuery(q); handleSearch(q); }}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-500 hover:border-slate-300 hover:text-slate-700 transition-all hover:bg-slate-100">
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Strategy buttons */}
      <div className="border-b border-slate-200 px-6 py-3 bg-white shrink-0">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2.5">Strategy</p>
        <div className="grid grid-cols-4 gap-2">
          {STRATEGIES.map(s => (
            <button key={s.id} onClick={() => setStrategy(s.id)}
              className={cn(
                "flex flex-col items-start gap-1 rounded-xl border px-3 py-2.5 text-left transition-all",
                strategy === s.id ? s.activeColor : "border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700 bg-white"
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
        <div className="flex items-center justify-between px-6 py-2 border-b border-slate-200 bg-white shrink-0">
          <p className="text-xs text-slate-500">
            <span className="text-slate-700 font-medium">{visibleResults.length}</span> results
            {strategy === "new_business" && <span className="text-slate-400"> · under 20 reviews</span>}
          </p>
          <Button size="sm" variant="outline" onClick={handleSaveAll}
            disabled={savingAll || unsavedCount === 0} className="h-8 text-xs">
            {savingAll ? <Loader2 className="h-3 w-3 mr-1.5 animate-spin" /> : <Plus className="h-3 w-3 mr-1.5" />}
            Save all ({unsavedCount})
          </Button>
        </div>
      )}

      {/* Results */}
      <div className="flex-1 overflow-y-auto bg-white">
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="relative">
              <Globe className="h-10 w-10 text-slate-200" />
              <Loader2 className="absolute inset-0 h-10 w-10 animate-spin text-emerald-500/50" />
            </div>
            <p className="text-sm text-slate-500">Scanning Google Maps…</p>
            <p className="text-xs text-slate-400">Detecting website quality for each result</p>
          </div>
        )}

        {!loading && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-center px-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
              <Search className="h-7 w-7 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-600">Search for companies</p>
            <p className="text-xs text-slate-400 max-w-xs">
              Pick a strategy above, then search. Results auto-filter to match your target.
            </p>
          </div>
        )}

        {!loading && results.length > 0 && visibleResults.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-center px-8">
            <Sparkles className="h-10 w-10 text-slate-300" />
            <p className="text-sm text-slate-500">No matches for this strategy</p>
            <button onClick={() => setStrategy("all")} className="text-xs text-emerald-600 hover:underline mt-1">
              Show all {results.length} results →
            </button>
          </div>
        )}

        <div className="divide-y divide-slate-100">
          {visibleResults.map(lead => (
            <div key={lead.placeId} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 transition-colors">
              {/* Quality badge */}
              <div className="shrink-0 w-24">
                <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium border", getQualityColor(lead.websiteQuality))}>
                  {getQualityLabel(lead.websiteQuality)}
                </span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-slate-800">{lead.name}</p>
                  {lead.industry && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                      <Briefcase className="h-2.5 w-2.5" />
                      {lead.industry}
                    </span>
                  )}
                  {lead.reviewCount !== undefined && lead.reviewCount < 20 && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-violet-50 border border-violet-100 px-1.5 py-0.5 text-[10px] text-violet-700">
                      <MessageSquareOff className="h-2.5 w-2.5" />
                      {lead.reviewCount} reviews
                    </span>
                  )}
                </div>
                <div className="flex items-center flex-wrap gap-x-3 gap-y-0.5 mt-0.5 text-xs text-slate-400">
                  {lead.website ? (
                    <a href={lead.website} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1 text-emerald-600 hover:underline truncate max-w-[200px]"
                      onClick={e => e.stopPropagation()}>
                      <Globe className="h-3 w-3 shrink-0" />
                      {lead.website.replace(/^https?:\/\//, "").slice(0, 32)}
                    </a>
                  ) : (
                    <span className="flex items-center gap-1 text-rose-500 font-medium">
                      <WifiOff className="h-3 w-3" /> No website
                    </span>
                  )}
                  {lead.phone && (
                    whatsappUrl(lead) ? (
                      <a href={whatsappUrl(lead)!} target="_blank" rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        title="Chat on WhatsApp"
                        className="flex items-center gap-1 text-green-600 hover:underline">
                        <MessageCircle className="h-3 w-3 shrink-0" />{lead.phone}
                      </a>
                    ) : (
                      <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{lead.phone}</span>
                    )
                  )}
                  {lead.address && <span className="flex items-center gap-1 truncate max-w-[220px]"><MapPin className="h-3 w-3 shrink-0" />{lead.address.slice(0, 45)}</span>}
                  {lead.rating !== undefined && (
                    <span className="flex items-center gap-0.5 text-amber-500">
                      <Star className="h-3 w-3" fill="currentColor" />
                      {lead.rating.toFixed(1)}
                      {lead.reviewCount !== undefined && <span className="text-slate-400 ml-0.5">({lead.reviewCount})</span>}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {whatsappUrl(lead) && (
                  <a href={whatsappUrl(lead)!} target="_blank" rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    title="Chat on WhatsApp"
                    className="flex items-center gap-1 rounded-lg border border-green-200 bg-green-50 px-2.5 py-1.5 text-xs text-green-700 hover:border-green-300 hover:bg-green-100 transition-colors">
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </a>
                )}
                <a href={mapsUrl(lead)} target="_blank" rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  title="Open in Google Maps"
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:border-slate-300 hover:bg-slate-50 transition-colors">
                  <Map className="h-3.5 w-3.5" /> Maps
                </a>

                {saved.has(lead.placeId) ? (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-600">
                    <CheckCircle className="h-4 w-4" /> Saved
                  </div>
                ) : (
                  <button onClick={() => handleSaveOne(lead)}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:border-slate-300 hover:bg-slate-50 transition-colors">
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Monthly Google Places search quota meter: free tier + $5 overage budget. */
function UsageMeter({ usage }: { usage: PlacesUsage }) {
  const pct = Math.min(100, Math.round((usage.used / usage.hardCap) * 100));
  const freePct = Math.round((usage.freeCap / usage.hardCap) * 100);

  const tone =
    usage.level === "blocked"
      ? { bar: "bg-rose-500", text: "text-rose-700", icon: <AlertTriangle className="h-3.5 w-3.5" /> }
      : usage.level === "overage"
      ? { bar: "bg-amber-500", text: "text-amber-700", icon: <AlertTriangle className="h-3.5 w-3.5" /> }
      : usage.level === "warn"
      ? { bar: "bg-amber-400", text: "text-amber-600", icon: <Gauge className="h-3.5 w-3.5" /> }
      : { bar: "bg-emerald-500", text: "text-slate-500", icon: <Gauge className="h-3.5 w-3.5" /> };

  const message =
    usage.level === "blocked"
      ? `Budget reached — ${usage.hardCap} searches used. Resets on the 1st.`
      : usage.level === "overage"
      ? `Free quota used — paying now (~$${usage.costSoFar.toFixed(2)}). ${usage.remainingTotal} left before the $5 cap.`
      : `${usage.remainingFree} of ${usage.freeCap} free searches left this month.`;

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2">
      <div className={cn("flex items-center justify-between text-[11px] font-medium mb-1.5", tone.text)}>
        <span className="flex items-center gap-1.5">{tone.icon}{message}</span>
        <span className="text-slate-400 tabular-nums">{usage.used} / {usage.hardCap}</span>
      </div>
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div className={cn("h-full transition-all", tone.bar)} style={{ width: `${pct}%` }} />
        {/* Marker showing where the free tier ends and the $5 paid zone begins. */}
        <div className="absolute top-0 h-full w-px bg-slate-400/70" style={{ left: `${freePct}%` }} title="Free tier limit" />
      </div>
    </div>
  );
}
