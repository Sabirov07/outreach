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

export async function createLead(data: {
  companyName: string;
  website?: string;
  websiteQuality?: WebsiteQuality;
  email?: string;
  phone?: string;
  country?: string;
  industry?: string;
  status?: LeadStatus;
  priority?: Priority;
  notes?: string;
  googleRating?: number;
  googlePlaceId?: string;
}) {
  const lead = await prisma.lead.create({ data });
  revalidatePath("/dashboard");
  return lead;
}

export async function updateLead(
  id: string,
  data: Partial<{
    companyName: string;
    website: string;
    websiteQuality: WebsiteQuality;
    email: string;
    phone: string;
    country: string;
    industry: string;
    status: LeadStatus;
    priority: Priority;
    notes: string;
    lastContacted: Date;
  }>
) {
  const lead = await prisma.lead.update({ where: { id }, data });
  revalidatePath("/dashboard");
  revalidatePath("/pipeline");
  return lead;
}

export async function deleteLead(id: string) {
  await prisma.lead.delete({ where: { id } });
  revalidatePath("/dashboard");
}

export async function deleteLeads(ids: string[]) {
  await prisma.lead.deleteMany({ where: { id: { in: ids } } });
  revalidatePath("/dashboard");
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  return updateLead(id, { status });
}

export async function getLeadsForPipeline() {
  return prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    include: { emails: { take: 1, orderBy: { sentAt: "desc" } } },
  });
}

export async function importLeadsFromCSV(
  rows: Array<{
    companyName: string;
    website?: string;
    email?: string;
    country?: string;
    notes?: string;
    industry?: string;
  }>
) {
  const created = await prisma.lead.createMany({
    data: rows.map((row) => ({
      companyName: row.companyName,
      website: row.website || null,
      email: row.email || null,
      country: row.country || null,
      notes: row.notes || null,
      industry: row.industry || null,
    })),
    skipDuplicates: true,
  });
  revalidatePath("/dashboard");
  return created;
}
