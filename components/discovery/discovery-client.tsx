"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { discoverLeads, saveDiscoveredLeads } from "@/app/actions/discovery";
import {
  Search,
  Loader2,
  Globe,
  Phone,
  MapPin,
  Star,
  Plus,
  CheckCircle,
} from "lucide-react";
import {
  cn,
  getQualityColor,
  getQualityLabel,
} from "@/lib/utils";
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

  const handleSearch = async (q?: string) => {
    const searchQuery = q || query;
    if (!searchQuery.trim()) return;
    setLoading(true);
    setResults([]);
    try {
      const leads = await discoverLeads(searchQuery);
      setResults(leads);
      if (leads.length === 0) toast.info("No results found");
    } catch (err) {
      toast.error("Discovery failed. Check your Google Places API key.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOne = async (lead: DiscoveredLead) => {
    try {
      await saveDiscoveredLeads([lead]);
      setSaved((prev) => new Set([...prev, lead.placeId]));
      toast.success(`${lead.name} added to leads`);
    } catch (err) {
      toast.error("Failed to save lead");
    }
  };

  const handleSaveAll = async () => {
    const unsaved = results.filter((r) => !saved.has(r.placeId));
    if (!unsaved.length) return;
    setSavingAll(true);
    try {
      await saveDiscoveredLeads(unsaved);
      setSaved(new Set(results.map((r) => r.placeId)));
      toast.success(`Saved ${unsaved.length} leads`);
    } catch (err) {
      toast.error("Failed to save leads");
    } finally {
      setSavingAll(false);
    }
  };

  const priorityLeads = results.filter(
    (r) => r.websiteQuality === "NO_WEBSITE" || r.websiteQuality === "OLD"
  );

  return (
    <div className="flex flex-col h-full">
      {/* Search bar */}
      <div className="border-b border-zinc-800 p-4 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="restauracja warszawa, dentysta kraków, firma budowlana..."
              className="pl-9"
            />
          </div>
          <Button
            onClick={() => handleSearch()}
            disabled={loading || !query.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Search"
            )}
          </Button>
        </div>

        {/* Quick queries */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_QUERIES.map((q) => (
            <button
              key={q}
              onClick={() => {
                setQuery(q);
                handleSearch(q);
              }}
              className="rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-400 hover:border-zinc-600 hover:text-zinc-200 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto">
        {results.length > 0 && (
          <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800">
            <div className="flex items-center gap-3 text-xs text-zinc-500">
              <span className="text-white font-medium">{results.length}</span> found
              {priorityLeads.length > 0 && (
                <>
                  <span>·</span>
                  <span className="text-orange-400 font-medium">{priorityLeads.length}</span>
                  <span>high priority (no/old site)</span>
                </>
              )}
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={handleSaveAll}
              disabled={savingAll || results.every((r) => saved.has(r.placeId))}
            >
              {savingAll ? (
                <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5 mr-1" />
              )}
              Save all to leads
            </Button>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-zinc-600" />
            <p className="text-sm text-zinc-500">Scanning Google Maps...</p>
          </div>
        )}

        {!loading && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-2">
            <Search className="h-10 w-10 text-zinc-800" />
            <p className="text-sm text-zinc-600">
              Enter a search query to find companies
            </p>
            <p className="text-xs text-zinc-700">
              e.g. &quot;restauracja warszawa&quot;, &quot;dentysta kraków&quot;
            </p>
          </div>
        )}

        <div className="divide-y divide-zinc-800/50">
          {results.map((lead) => (
            <div
              key={lead.placeId}
              className="flex items-center gap-4 px-4 py-3 hover:bg-zinc-900/50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-zinc-100 truncate">
                    {lead.name}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium shrink-0",
                      getQualityColor(lead.websiteQuality)
                    )}
                  >
                    {getQualityLabel(lead.websiteQuality)}
                  </span>
                </div>

                <div className="flex items-center gap-3 mt-0.5 text-xs text-zinc-500">
                  {lead.website && (
                    <a
                      href={lead.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-blue-400 hover:underline truncate max-w-[180px]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Globe className="h-3 w-3 shrink-0" />
                      {lead.website.replace(/^https?:\/\//, "").slice(0, 30)}
                    </a>
                  )}
                  {lead.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {lead.phone}
                    </span>
                  )}
                  {lead.address && (
                    <span className="flex items-center gap-1 truncate max-w-[200px]">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {lead.address.slice(0, 40)}
                    </span>
                  )}
                  {lead.rating && (
                    <span className="flex items-center gap-0.5">
                      <Star className="h-3 w-3 text-yellow-500" fill="currentColor" />
                      {lead.rating.toFixed(1)}
                    </span>
                  )}
                </div>
              </div>

              {saved.has(lead.placeId) ? (
                <div className="flex items-center gap-1 text-xs text-green-400 shrink-0">
                  <CheckCircle className="h-4 w-4" />
                  Saved
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleSaveOne(lead)}
                  className="shrink-0"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
