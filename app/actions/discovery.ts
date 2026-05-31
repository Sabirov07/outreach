"use server";

import { searchPlaces, detectWebsiteQuality } from "@/lib/places";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import {
  getPlacesUsage,
  recordPlacesSearch,
  PLACES_HARD_CAP,
  PLACES_OVERAGE_BUDGET_USD,
  type PlacesUsage,
} from "@/lib/usage";

export async function discoverLeads(query: string) {
  // Block before spending if we've hit the free tier + $5 overage budget.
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

  const results = await Promise.all(
    places.map(async (place) => {
      const quality = await detectWebsiteQuality(place.website);
      return {
        ...place,
        industry: place.industry || fallbackIndustry,
        websiteQuality: quality,
      };
    })
  );

  return { results, usage: updatedUsage };
}

/** Read this month's Places usage (for displaying the quota meter). */
export async function getDiscoveryUsage(): Promise<PlacesUsage> {
  return getPlacesUsage();
}

/**
 * Best-effort industry guess from the search query, used only when Google
 * doesn't return a place type. Strips a trailing city/location word so that
 * e.g. "restaurant warsaw" -> "Restaurant".
 */
function deriveIndustry(query: string): string | undefined {
  const words = query.trim().split(/\s+/);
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
        country: lead.country || "Poland",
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
