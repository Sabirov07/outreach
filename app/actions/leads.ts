"use server";

import { prisma } from "@/lib/prisma";
import { requireAuthenticated } from "@/lib/auth-server";
import { revalidatePath } from "next/cache";

// Cache leads for 30 seconds to reduce DB load
const LeadsCache = {
  data: null as any[] | null,
  timestamp: 0,
  timeout: 30000, // 30 seconds
  cacheKey: "",
};

export async function getLeads(filters?: {
  search?: string;
  status?: string;
  quality?: string;
  priority?: string;
}) {
  const cacheKey = JSON.stringify(filters || {});
  
  // Check cache
  if (LeadsCache.data && 
      Date.now() - LeadsCache.timestamp < LeadsCache.timeout &&
      LeadsCache.cacheKey === cacheKey) {
    return LeadsCache.data;
  }

  const where: Record<string, unknown> = {};

  if (filters?.search) {
    where.OR = [
      { companyName: { contains: filters.search, mode: "insensitive" } },
      { email: { contains: filters.search, mode: "insensitive" } },
      { website: { contains: filters.search, mode: "insensitive" } },
      { country: { contains: filters.search, mode: "insensitive" } },
      { industry: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  if (filters?.status && filters.status !== "ALL") {
    where.status = filters.status;
  }

  if (filters?.quality && filters.quality !== "ALL") {
    where.websiteQuality = filters.quality;
  }

  if (filters?.priority && filters.priority !== "ALL") {
    where.priority = filters.priority;
  }

  const leads = await prisma.lead.findMany({
    where,
    include: {
      emails: { orderBy: { sentAt: "desc" }, take: 3 }, // Reduced from 5
      followUps: { orderBy: { createdAt: "desc" }, take: 2 }, // Reduced from all
    },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    take: 100, // Limit results
  });
  
  // Update cache
  LeadsCache.data = leads;
  LeadsCache.timestamp = Date.now();
  LeadsCache.cacheKey = cacheKey;
  
  return leads;
}

export async function getLead(id: string) {
  return prisma.lead.findUnique({
    where: { id },
    include: {
      emails: { orderBy: { sentAt: "desc" }, take: 10 },
      followUps: { orderBy: { createdAt: "desc" } },
    },
  });
}

export async function getLeadsForPipeline() {
  // Check cache
  if (LeadsCache.data && 
      Date.now() - LeadsCache.timestamp < LeadsCache.timeout) {
    return LeadsCache.data;
  }
  
  const leads = await prisma.lead.findMany({
    orderBy: [{ status: "asc" }, { priority: "desc" }, { createdAt: "desc" }],
    take: 100,
  });
  
  return leads;
}

export async function createLead(data: {
  companyName: string;
  website?: string | null;
  websiteQuality?: string;
  email?: string | null;
  phone?: string | null;
  country?: string | null;
  industry?: string | null;
  priority?: string;
  notes?: string | null;
  googleRating?: number | null;
  googlePlaceId?: string | null;
}) {
  await requireAuthenticated();

  const lead = await prisma.lead.create({ data });
  // Clear cache
  LeadsCache.data = null;
  revalidatePath("/dashboard");
  return lead;
}

export async function updateLead(id: string, data: {
  companyName?: string;
  website?: string | null;
  websiteQuality?: string;
  email?: string | null;
  phone?: string | null;
  country?: string | null;
  industry?: string | null;
  status?: string;
  priority?: string;
  notes?: string | null;
  googleRating?: number | null;
  lastContacted?: Date | null;
}) {
  await requireAuthenticated();

  const lead = await prisma.lead.update({
    where: { id },
    data,
  });
  // Clear cache
  LeadsCache.data = null;
  revalidatePath("/dashboard");
  return lead;
}

export async function updateLeadStatus(id: string, status: string) {
  await requireAuthenticated();

  const lead = await prisma.lead.update({
    where: { id },
    data: { status, lastContacted: new Date() },
  });
  // Clear cache
  LeadsCache.data = null;
  revalidatePath("/dashboard");
  return lead;
}

export async function deleteLeads(ids: string[]) {
  await requireAuthenticated();

  await prisma.lead.deleteMany({
    where: { id: { in: ids } },
  });
  // Clear cache
  LeadsCache.data = null;
  revalidatePath("/dashboard");
  return { success: true };
}

export async function importLeadsFromCSV(leads: Array<{
  companyName: string;
  website?: string;
  email?: string;
  country?: string;
  industry?: string;
  notes?: string;
}>) {
  await requireAuthenticated();

  const created = await prisma.lead.createMany({
    data: leads.map(lead => ({
      companyName: lead.companyName,
      website: lead.website || null,
      email: lead.email || null,
      country: lead.country || null,
      industry: lead.industry || null,
      notes: lead.notes || null,
      status: "NEW",
      priority: "MEDIUM",
    })),
  });
  // Clear cache
  LeadsCache.data = null;
  revalidatePath("/dashboard");
  return created;
}
