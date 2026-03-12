"use server";

import { searchPlaces, detectWebsiteQuality } from "@/lib/places";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { WebsiteQuality } from "@prisma/client";

export async function discoverLeads(query: string) {
  const places = await searchPlaces(query);

  const results = await Promise.all(
    places.map(async (place) => {
      const quality = await detectWebsiteQuality(place.website);
      return { ...place, websiteQuality: quality };
    })
  );

  return results;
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
        websiteQuality: lead.websiteQuality as WebsiteQuality,
        phone: lead.phone || null,
        country: lead.country || "Polska",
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
