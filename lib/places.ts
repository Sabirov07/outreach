import {
  DEFAULT_SEARCH_COORDINATES,
  DEFAULT_SEARCH_COUNTRY,
  DEFAULT_SEARCH_LANGUAGE_CODE,
  DEFAULT_SEARCH_RADIUS_METERS,
  DEFAULT_SEARCH_REGION_CODE,
} from "@/lib/search-defaults";

export interface PlaceResult {
  placeId: string;
  name: string;
  website?: string;
  phone?: string;
  address?: string;
  rating?: number;
  reviewCount?: number;
  country?: string;
  phoneIntl?: string;
  industry?: string;
  /** Google business status, e.g. "OPERATIONAL" / "CLOSED_TEMPORARILY". */
  businessStatus?: string;
}

export interface SearchOptions {
  /**
   * Keep only businesses with no website. Google has no server-side filter for
   * this, so we pull the page (1 billable request either way) and drop the rest
   * here — but it lets us skip the website-quality HTTP probes downstream.
   */
  noWebsiteOnly?: boolean;
}

/**
 * Scores how good a no-website business is as an outreach lead (higher = hotter).
 * We sell websites, so the ideal lead is a real, operational, well-reviewed
 * business we can actually reach — they have budget and a clear gap to fill.
 */
export function scoreNoWebsiteLead(p: PlaceResult): number {
  let score = 0;
  // Reachable to pitch (call / WhatsApp) — without this the lead is near useless.
  if (p.phone || p.phoneIntl) score += 40;
  // Reviews prove it's a real, active business and not a dead/ghost listing.
  const reviews = p.reviewCount ?? 0;
  score += Math.min(25, Math.round(Math.log10(reviews + 1) * 18)); // 0→0, ~10→18, ~100→cap 25
  // A well-run business is likelier to invest in a proper site.
  if (p.rating) score += Math.round((p.rating / 5) * 20);
  // Prefer operational businesses; unknown status is treated as open.
  if (!p.businessStatus || p.businessStatus === "OPERATIONAL") score += 15;
  return score;
}

export async function searchPlaces(
  query: string,
  options: SearchOptions = {}
): Promise<PlaceResult[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) throw new Error("GOOGLE_PLACES_API_KEY not set");

  // Text Search (New)
  const searchRes = await fetch(
    "https://places.googleapis.com/v1/places:searchText",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        // businessStatus is a Pro-tier field — we already pay Enterprise (website,
        // phone, rating), so it adds no cost but lets us drop closed listings.
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.websiteUri,places.nationalPhoneNumber,places.internationalPhoneNumber,places.formattedAddress,places.rating,places.userRatingCount,places.addressComponents,places.primaryTypeDisplayName,places.businessStatus",
      },
      body: JSON.stringify({
        textQuery: query,
        maxResultCount: 20,
        languageCode: DEFAULT_SEARCH_LANGUAGE_CODE,
        regionCode: DEFAULT_SEARCH_REGION_CODE,
        locationBias: {
          circle: {
            center: DEFAULT_SEARCH_COORDINATES,
            radius: DEFAULT_SEARCH_RADIUS_METERS,
          },
        },
      }),
    }
  );

  if (!searchRes.ok) {
    const err = await searchRes.json().catch(() => ({}));
    throw new Error(
      `Places API error: ${searchRes.status} — ${err?.error?.message || searchRes.statusText}`
    );
  }

  const searchData = await searchRes.json();
  const places: PlaceResult[] = [];

  for (const place of searchData.places || []) {
    const country =
      (place.addressComponents as { types?: string[]; longText?: string }[] | undefined)
        ?.find((c) => c.types?.includes("country"))?.longText || DEFAULT_SEARCH_COUNTRY;

    places.push({
      placeId: place.id,
      name: place.displayName?.text || "Unknown",
      website: place.websiteUri,
      phone: place.nationalPhoneNumber,
      phoneIntl: place.internationalPhoneNumber,
      address: place.formattedAddress,
      rating: place.rating,
      reviewCount: place.userRatingCount,
      country,
      industry: place.primaryTypeDisplayName?.text,
      businessStatus: place.businessStatus,
    });
  }

  if (options.noWebsiteOnly) {
    return places
      .filter((p) => !p.website)
      .sort((a, b) => scoreNoWebsiteLead(b) - scoreNoWebsiteLead(a));
  }

  return places;
}

export async function detectWebsiteQuality(
  url?: string
): Promise<"NO_WEBSITE" | "OLD" | "BAD" | "GOOD"> {
  if (!url) return "NO_WEBSITE";

  try {
    const res = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return "BAD";

    const poweredBy = res.headers.get("x-powered-by") || "";
    const server = res.headers.get("server") || "";

    if (
      poweredBy.includes("PHP/5") ||
      poweredBy.includes("PHP/4") ||
      server.includes("Apache/2.2")
    ) {
      return "OLD";
    }

    const lastMod = res.headers.get("last-modified");
    if (lastMod) {
      const yearsOld =
        (Date.now() - new Date(lastMod).getTime()) / (1000 * 60 * 60 * 24 * 365);
      if (yearsOld > 5) return "OLD";
      if (yearsOld > 2) return "BAD";
    }

    return "GOOD";
  } catch {
    return "BAD";
  }
}
