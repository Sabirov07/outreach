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
}

export async function searchPlaces(query: string): Promise<PlaceResult[]> {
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
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.websiteUri,places.nationalPhoneNumber,places.internationalPhoneNumber,places.formattedAddress,places.rating,places.userRatingCount,places.addressComponents,places.primaryTypeDisplayName",
      },
      body: JSON.stringify({
        textQuery: query,
        maxResultCount: 20,
        languageCode: "pl",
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
      (place.addressComponents as { types: string[]; longText: string }[] | undefined)
        ?.find((c) => c.types.includes("country"))?.longText || "Poland";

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
    });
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
