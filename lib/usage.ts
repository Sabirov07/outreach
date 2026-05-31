import { prisma } from "@/lib/prisma";

/**
 * Google Places API (New) — Text Search billing.
 *
 * This app's field mask requests Enterprise-tier fields (websiteUri, phone
 * numbers, rating, userRatingCount), so every search is billed under the
 * "Text Search Enterprise" SKU.
 *
 *   - Free monthly cap : 1,000 requests   (Enterprise SKU free tier)
 *   - Cost beyond free  : $35 / 1,000      = $0.035 per request
 *   - Allowed overage   : $5               ≈ 142 extra requests
 *   - Hard cap          : 1,000 + 142      = 1,142 requests / month
 *
 * Source: https://developers.google.com/maps/billing-and-pricing/pricing
 */
export const PLACES_FREE_MONTHLY = 1000;
export const PLACES_COST_PER_REQUEST = 0.035;
export const PLACES_OVERAGE_BUDGET_USD = 5;
export const PLACES_HARD_CAP =
  PLACES_FREE_MONTHLY +
  Math.floor(PLACES_OVERAGE_BUDGET_USD / PLACES_COST_PER_REQUEST); // 1142

export const PLACES_WARN_AT = Math.floor(PLACES_FREE_MONTHLY * 0.8); // 800

export type UsageLevel = "ok" | "warn" | "overage" | "blocked";

export interface PlacesUsage {
  used: number;
  freeCap: number;
  hardCap: number;
  /** Free searches still remaining (0 once you start paying). */
  remainingFree: number;
  /** Searches left before the hard cap blocks you. */
  remainingTotal: number;
  /** Paid requests so far this month (0 while inside the free tier). */
  paidRequests: number;
  /** Estimated $ spent beyond the free tier this month. */
  costSoFar: number;
  level: UsageLevel;
  month: string;
}

/** Current month key in UTC, e.g. "2026-05". */
export function currentMonthKey(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

function levelFor(used: number): UsageLevel {
  if (used >= PLACES_HARD_CAP) return "blocked";
  if (used >= PLACES_FREE_MONTHLY) return "overage";
  if (used >= PLACES_WARN_AT) return "warn";
  return "ok";
}

function toUsage(used: number, month: string): PlacesUsage {
  const paidRequests = Math.max(0, used - PLACES_FREE_MONTHLY);
  return {
    used,
    freeCap: PLACES_FREE_MONTHLY,
    hardCap: PLACES_HARD_CAP,
    remainingFree: Math.max(0, PLACES_FREE_MONTHLY - used),
    remainingTotal: Math.max(0, PLACES_HARD_CAP - used),
    paidRequests,
    costSoFar: paidRequests * PLACES_COST_PER_REQUEST,
    level: levelFor(used),
    month,
  };
}

/** Read this month's Places search usage without changing it. */
export async function getPlacesUsage(): Promise<PlacesUsage> {
  const month = currentMonthKey();
  const row = await prisma.apiUsage.findUnique({ where: { month } });
  return toUsage(row?.searchCount ?? 0, month);
}

/**
 * Atomically record one billable search and return the updated usage.
 * Call this only after a search request actually succeeded.
 */
export async function recordPlacesSearch(): Promise<PlacesUsage> {
  const month = currentMonthKey();
  const row = await prisma.apiUsage.upsert({
    where: { month },
    create: { month, searchCount: 1 },
    update: { searchCount: { increment: 1 } },
  });
  return toUsage(row.searchCount, month);
}
