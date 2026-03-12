export interface PlaceResult {
  placeId: string;
  name: string;
  website?: string;
  phone?: string;
  address?: string;
  rating?: number;
  country?: string;
}

export async function searchPlaces(query: string): Promise<PlaceResult[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) throw new Error("GOOGLE_PLACES_API_KEY not set");

  const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(
    query
  )}&key=${apiKey}&language=pl`;

  const searchRes = await fetch(searchUrl);
  const searchData = await searchRes.json();

  if (searchData.status !== "OK" && searchData.status !== "ZERO_RESULTS") {
    throw new Error(
      `Places API error: ${searchData.status}${searchData.error_message ? " — " + searchData.error_message : ""}`
    );
  }

  const places: PlaceResult[] = [];

  for (const place of (searchData.results || []).slice(0, 20)) {
    const detailUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=name,website,formatted_phone_number,formatted_address,rating,address_components&key=${apiKey}&language=pl`;
    const detailRes = await fetch(detailUrl);
    const detailData = await detailRes.json();
    const detail = detailData.result || {};

    const country =
      detail.address_components?.find((c: { types: string[]; long_name: string }) =>
        c.types.includes("country")
      )?.long_name || "Polska";

    places.push({
      placeId: place.place_id,
      name: detail.name || place.name,
      website: detail.website,
      phone: detail.formatted_phone_number,
      address: detail.formatted_address,
      rating: detail.rating || place.rating,
      country,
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

    // Old/outdated indicators
    if (
      poweredBy.includes("PHP/5") ||
      poweredBy.includes("PHP/4") ||
      server.includes("Apache/2.2")
    ) {
      return "OLD";
    }

    // Check last-modified header
    const lastMod = res.headers.get("last-modified");
    if (lastMod) {
      const modDate = new Date(lastMod);
      const yearsOld =
        (Date.now() - modDate.getTime()) / (1000 * 60 * 60 * 24 * 365);
      if (yearsOld > 5) return "OLD";
      if (yearsOld > 2) return "BAD";
    }

    return "GOOD";
  } catch {
    return "BAD";
  }
}
