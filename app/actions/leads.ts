"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { LeadStatus, Priority, WebsiteQuality } from "@prisma/client";

export async function getLeads(filters?: {
  search?: string;
  status?: string;
  quality?: string;
  priority?: string;
}) {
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
    where.status = filters.status as LeadStatus;
  }

  if (filters?.quality && filters.quality !== "ALL") {
    where.websiteQuality = filters.quality as WebsiteQuality;
  }

  if (filters?.priority && filters.priority !== "ALL") {
    where.priority = filters.priority as Priority;
  }

  return prisma.lead.findMany({
    where,
    include: {
      emails: { orderBy: { sentAt: "desc" }, take: 5 },
      followUps: { orderBy: { createdAt: "desc" } },
    },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });
}

export async function getLead(id: string) {
  return prisma.lead.findUnique({
    where: { id },
    include: {
      emails: { orderBy: { sentAt: "desc" } },
      followUps: { orderBy: { createdAt: "desc" } },
    },
  });
}

export async function getLeadsForPipeline() {
  return prisma.lead.findMany({
    orderBy: [{ status: "asc" }, { priority: "desc" }, { createdAt: "desc" }],
  });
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
  const lead = await prisma.lead.create({ data });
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
  const lead = await prisma.lead.update({
    where: { id },
    data,
  });
  revalidatePath("/dashboard");
  return lead;
}

export async function updateLeadStatus(id: string, status: string) {
  const lead = await prisma.lead.update({
    where: { id },
    data: { status, lastContacted: new Date() },
  });
  revalidatePath("/dashboard");
  return lead;
}

export async function deleteLeads(ids: string[]) {
  await prisma.lead.deleteMany({
    where: { id: { in: ids } },
  });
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
  revalidatePath("/dashboard");
  return created;
}
