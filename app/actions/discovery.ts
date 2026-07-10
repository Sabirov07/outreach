"use server";

import {
  searchPlaces,
  detectWebsiteQuality,
  scoreNoWebsiteLead,
  type PlaceResult,
} from "@/lib/places";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_SEARCH_CITY,
  DEFAULT_SEARCH_COUNTRY,
  DEFAULT_SEARCH_PLACE,
} from "@/lib/search-defaults";
import { requireAuthenticated } from "@/lib/auth-server";
import { revalidatePath } from "next/cache";
import {
  getPlacesUsage,
  recordPlacesSearch,
  PLACES_HARD_CAP,
  PLACES_OVERAGE_BUDGET_USD,
  type PlacesUsage,
} from "@/lib/usage";

/** Reuse a cached search for this long before paying Google again. */
const SEARCH_CACHE_TTL_DAYS = 30;

export type DiscoveredResult = PlaceResult & {
  websiteQuality: string;
  /** Outreach fit for no-website leads (higher = hotter); 0 when it has a site. */
  noWebsiteScore: number;
};

/** Normalize a query so repeated searches share a cache row. */
function normalizeQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

export async function discoverLeads(query: string) {
  await requireAuthenticated();

  const key = normalizeQuery(query);
  if (!key) return { results: [] as DiscoveredResult[], usage: await getPlacesUsage(), cached: false };

  // 1. Serve from cache when fresh — this costs ZERO Google tokens.
  const cached = await prisma.searchCache.findUnique({ where: { query: key } });
  if (cached) {
    const ageDays = (Date.now() - cached.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    if (ageDays < SEARCH_CACHE_TTL_DAYS) {
      await prisma.searchCache.update({
        where: { query: key },
        data: { hits: { increment: 1 } },
      });
      return {
        results: rankResults(cached.results as unknown as DiscoveredResult[]),
        usage: await getPlacesUsage(),
        cached: true,
      };
    }
  }

  // 2. Cache miss → we're about to spend. Block if we've hit the budget cap.
  const usage = await getPlacesUsage();
  if (usage.used >= PLACES_HARD_CAP) {
    throw new Error(
      `Monthly search budget reached — ${PLACES_HARD_CAP} searches (1,000 free + $${PLACES_OVERAGE_BUDGET_USD} overage). Resets on the 1st.`
    );
  }

  const places = await searchPlaces(query);

  // Only count the request once the (billable) API call actually succeeded.
  const updatedUsage = await recordPlacesSearch();

  const fallbackIndustry = deriveIndustry(query);

  // Probe website quality only for places that HAVE a site — no-website leads
  // are classified instantly with no outbound request.
  const results: DiscoveredResult[] = await Promise.all(
    places.map(async (place) => {
      const quality = place.website
        ? await detectWebsiteQuality(place.website)
        : "NO_WEBSITE";
      const enriched = { ...place, industry: place.industry || fallbackIndustry };
      return {
        ...enriched,
        websiteQuality: quality,
        noWebsiteScore: place.website ? 0 : scoreNoWebsiteLead(enriched),
      };
    })
  );

  // 3. Persist the result so re-running this query is free for the next 30 days.
  await prisma.searchCache.upsert({
    where: { query: key },
    create: { query: key, results: results as unknown as object },
    update: { results: results as unknown as object, createdAt: new Date() },
  });

  return { results: rankResults(results), usage: updatedUsage, cached: false };
}

/** No-website leads first (best fit on top), then the rest by website quality. */
function rankResults(results: DiscoveredResult[]): DiscoveredResult[] {
  return [...results].sort((a, b) => {
    const aNo = a.websiteQuality === "NO_WEBSITE";
    const bNo = b.websiteQuality === "NO_WEBSITE";
    if (aNo && bNo) return (b.noWebsiteScore ?? 0) - (a.noWebsiteScore ?? 0);
    if (aNo) return -1;
    if (bNo) return 1;
    return 0;
  });
}

/** Read this month's Places usage (for displaying the quota meter). */
export async function getDiscoveryUsage(): Promise<PlacesUsage> {
  return getPlacesUsage();
}

/**
 * Best-effort industry guess from the search query, used only when Google
 * doesn't return a place type. Strips a trailing city/location word so that
 * e.g. "restaurant New York, USA" -> "Restaurant".
 */
function deriveIndustry(query: string): string | undefined {
  const strippedQuery = query
    .replace(new RegExp(`${DEFAULT_SEARCH_PLACE}$`, "i"), "")
    .replace(new RegExp(`${DEFAULT_SEARCH_CITY}$`, "i"), "")
    .replace(/,\s*$/, "")
    .trim();
  const words = strippedQuery.split(/\s+/);
  if (words.length === 0 || !words[0]) return undefined;
  // Assume the last token is a location when the query has 2+ words.
  const typeWords = words.length > 1 ? words.slice(0, -1) : words;
  const label = typeWords.join(" ").trim();
  if (!label) return undefined;
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export async function saveDiscoveredLeads(
  leads: Array<{
    placeId: string;
    name: string;
    website?: string;
    websiteQuality: string;
    phone?: string;
    address?: string;
    rating?: number;
    reviewCount?: number;
    country?: string;
    industry?: string;
  }>
) {
  await requireAuthenticated();

  const saved = [];

  for (const lead of leads) {
    // Skip if already imported
    const existing = await prisma.lead.findFirst({
      where: { googlePlaceId: lead.placeId },
    });
    if (existing) continue;

    const created = await prisma.lead.create({
      data: {
        companyName: lead.name,
        website: lead.website || null,
        websiteQuality: lead.websiteQuality,
        phone: lead.phone || null,
        country: lead.country || DEFAULT_SEARCH_COUNTRY,
        industry: lead.industry || null,
        googlePlaceId: lead.placeId,
        googleRating: lead.rating || null,
        notes: lead.address || null,
      },
    });
    saved.push(created);
  }

  revalidatePath("/dashboard");
  return saved;
}
