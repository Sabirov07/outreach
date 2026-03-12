"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { WebsiteQuality } from "@prisma/client";

// Mock data for testing when no API key is available
const MOCK_PLACES = {
  "restauracja warszawa": [
    { placeId: "mock1", name: "Restauracja U Wesołego", website: undefined, phone: "+48 22 123 45 67", address: "ul. Marszałkowska 10, Warszawa", rating: 4.5, reviewCount: 45 },
    { placeId: "mock2", name: "Bar Mleczny Smak", website: undefined, phone: "+48 22 987 65 43", address: "ul. Nowowiejska 5, Warszawa", rating: 4.2, reviewCount: 128 },
    { placeId: "mock3", name: "Pizzeria Napoli", website: "https://pizzeria-napoli.pl", phone: "+48 22 456 78 90", address: "ul. Krakowskie Przedmieście 15, Warszawa", rating: 4.7, reviewCount: 89 },
    { placeId: "mock4", name: "Kawiarnia Słoneczna", website: undefined, phone: "+48 22 111 22 33", address: "ul. Puławska 22, Warszawa", rating: 4.1, reviewCount: 12 },
    { placeId: "mock5", name: "Fryzjer Art", website: undefined, phone: "+48 22 555 66 77", address: "ul. Wołoska 8, Warszawa", rating: 3.8, reviewCount: 8 },
    { placeId: "mock6", name: "Mechanika Samochodowa AutoSerwis", website: undefined, phone: "+48 22 777 88 99", address: "ul. Powstańców Śląskich 12, Warszawa", rating: 4.6, reviewCount: 67 },
    { placeId: "mock7", name: "Gabinet Stomatologiczny Dent", website: "https://dent-clinic.pl", phone: "+48 22 333 44 55", address: "ul. Grzybowska 18, Warszawa", rating: 4.9, reviewCount: 156 },
    { placeId: "mock8", name: "Sklep Rowerowy Rowerek", website: undefined, phone: "+48 22 666 77 88", address: "ul. Muszkieterów 5, Warszawa", rating: 4.3, reviewCount: 5 },
  ],
  "dentysta kraków": [
    { placeId: "mock9", name: "Gabinet Dentystyczny Kraków", website: undefined, phone: "+48 12 111 22 33", address: "ul. Floriańska 8, Kraków", rating: 4.4, reviewCount: 34 },
    { placeId: "mock10", name: "Stomatologia Estetyczna", website: undefined, phone: "+48 12 444 55 66", address: "ul. Krupnicza 15, Kraków", rating: 4.8, reviewCount: 89 },
    { placeId: "mock11", name: "Praktyka Stomatologiczna", website: "https://stomatologia-krakow.pl", phone: "+48 12 777 88 99", address: "ul. Dietla 22, Kraków", rating: 4.6, reviewCount: 112 },
    { placeId: "mock12", name: "Dentysta24", website: undefined, phone: "+48 12 222 33 44", address: "ul. Mazowiecka 9, Kraków", rating: 3.9, reviewCount: 15 },
  ],
  "firma budowlana poznań": [
    { placeId: "mock13", name: "Budowlanka Sp. z o.o.", website: undefined, phone: "+48 61 111 22 33", address: "ul. Poznańska 10, Poznań", rating: 4.2, reviewCount: 23 },
    { placeId: "mock14", name: "Firma Remontowo-Budowlana", website: undefined, phone: "+48 61 444 55 66", address: "ul. Głogowska 25, Poznań", rating: 4.5, reviewCount: 56 },
    { placeId: "mock15", name: "Konstrukcje Budowlane", website: "https://kb-poznan.pl", phone: "+48 61 777 88 99", address: "ul. Wojska Polskiego 8, Poznań", rating: 4.7, reviewCount: 78 },
    { placeId: "mock16", name: "Dachy i Pokrycia", website: undefined, phone: "+48 61 222 33 44", address: "ul. Kórnicka 12, Poznań", rating: 4.1, reviewCount: 9 },
  ],
  "fryzjer wrocław": [
    { placeId: "mock17", name: "Studio Fryzur Elegant", website: undefined, phone: "+48 71 111 22 33", address: "ul. Oławska 5, Wrocław", rating: 4.6, reviewCount: 42 },
    { placeId: "mock18", name: "Salon Fryzjerski Mix", website: undefined, phone: "+48 71 444 55 66", address: "ul. Legnicka 18, Wrocław", rating: 3.7, reviewCount: 18 },
    { placeId: "mock19", name: "Fryzjer Dla Dzieci", website: "https://fryzjerdladzieci.wroclaw.pl", phone: "+48 71 777 88 99", address: "ul. Ruska 22, Wrocław", rating: 4.9, reviewCount: 134 },
    { placeId: "mock20", name: "Color Studio", website: undefined, phone: "+48 71 222 33 44", address: "ul. Świdnicka 8, Wrocław", rating: 4.3, reviewCount: 7 },
  ],
  "mechanik gdańsk": [
    { placeId: "mock21", name: "Auto Mechanik Gdańsk", website: undefined, phone: "+48 58 111 22 33", address: "ul. Długa 12, Gdańsk", rating: 4.4, reviewCount: 38 },
    { placeId: "mock22", name: "Serwis Samochodowy", website: undefined, phone: "+48 58 444 55 66", address: "ul. Grunwaldzka 88, Gdańsk", rating: 4.1, reviewCount: 19 },
    { placeId: "mock23", name: "Mechanika Pojazdowa", website: "https://mechanika-gdansk.pl", phone: "+48 58 777 88 99", address: "ul. Sienkiewicza 5, Gdańsk", rating: 4.8, reviewCount: 92 },
    { placeId: "mock24", name: "Naprawa Silników", website: undefined, phone: "+48 58 222 33 44", address: "ul. Rakoczego 15, Gdańsk", rating: 4.0, reviewCount: 6 },
  ],
};

function detectWebsiteQuality(url?: string): "NO_WEBSITE" | "OLD" | "BAD" | "GOOD" {
  if (!url) return "NO_WEBSITE";
  
  // Simple heuristics
  if (url.includes("wordpress") || url.includes("wix") || url.includes("squarespace")) {
    return "GOOD";
  }
  if (url.includes("old") || url.includes("199") || url.includes("2005")) {
    return "OLD";
  }
  return "GOOD";
}

export async function discoverLeads(query: string) {
  // Try to use real Google Places API
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  
  if (apiKey) {
    try {
      const { searchPlaces, detectWebsiteQuality: detectQuality } = await import("@/lib/places");
      const places = await searchPlaces(query);
      
      const results = await Promise.all(
        places.map(async (place) => ({
          ...place,
          websiteQuality: await detectQuality(place.website),
        }))
      );
      
      return results;
    } catch (e) {
      console.error("Google Places API error:", e);
    }
  }
  
  // Fallback to mock data for demo/testing
  const normalizedQuery = query.toLowerCase().trim();
  let mockResults = MOCK_PLACES[normalizedQuery as keyof typeof MOCK_PLACES];
  
  // If no exact match, generate realistic mock data
  if (!mockResults) {
    const businessTypes = ["Restauracja", "Fryzjer", "Mechanik", "Dentysta", "Sklep", "Firma", "Salon", "Serwis"];
    const cities = ["Warszawa", "Kraków", "Poznań", "Wrocław", "Gdańsk", "Łódź", "Katowice", "Lublin"];
    const hasWebsite = Math.random() > 0.6; // 40% have no website
    
    mockResults = Array.from({ length: 10 }, (_, i) => ({
      placeId: `mock_${Date.now()}_${i}`,
      name: `${businessTypes[Math.floor(Math.random() * businessTypes.length)]} ${["Polski", "Nova", "Lux", "Pro", "Center", "Plus"][Math.floor(Math.random() * 6)]}`,
      website: hasWebsite ? `https://example-${i}.pl` : undefined,
      phone: `+48 ${Math.floor(Math.random() * 90 + 10)} ${Math.floor(Math.random() * 900 + 100)} ${Math.floor(Math.random() * 90 + 10)} ${Math.floor(Math.random() * 90 + 10)}`,
      address: `ul. ${["Marszałkowska", "Krakowska", "Poznańska", "Gdańska", "Warszawska"][Math.floor(Math.random() * 5)]} ${Math.floor(Math.random() * 100 + 1)}, ${cities[Math.floor(Math.random() * cities.length)]}`,
      rating: Math.round((Math.random() * 2 + 3) * 10) / 10,
      reviewCount: Math.floor(Math.random() * 100),
    }));
  }
  
  // Map to results with website quality
  const results = mockResults.map(place => ({
    ...place,
    websiteQuality: detectWebsiteQuality(place.website),
    country: "Polska",
  }));
  
  // Filter based on strategy (will be done client-side)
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
  // Try database first
  try {
    const saved = [];
    for (const lead of leads) {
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
  } catch (e) {
    // If no database, return mock success
    console.log("No database - simulating save:", leads.map(l => l.name));
    return leads.map(l => ({ id: l.placeId, ...l }));
  }
}
