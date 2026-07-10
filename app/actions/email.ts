"use server";

import { prisma } from "@/lib/prisma";
import { generateColdEmail, generateFollowUpEmail } from "@/lib/openai";
import { sendEmail } from "@/lib/resend";
import { revalidatePath } from "next/cache";
import { sleep } from "@/lib/utils";
import { requireAuthenticated } from "@/lib/auth-server";

export async function generateEmail(leadId: string) {
  await requireAuthenticated();

  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead) throw new Error("Lead not found");

  const result = await generateColdEmail({
    companyName: lead.companyName,
    industry: lead.industry,
    websiteQuality: lead.websiteQuality,
    country: lead.country,
    website: lead.website,
  });

  return result;
}

export async function sendLeadEmail(
  leadId: string,
  subject: string,
  body: string
) {
  await requireAuthenticated();

  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead) throw new Error("Lead not found");
  if (!lead.email) throw new Error("Lead has no email address");

  const { id: resendId } = await sendEmail({ to: lead.email, subject, body });

  await prisma.emailLog.create({
    data: { leadId, subject, body, resendId, type: "OUTREACH" },
  });

  await prisma.lead.update({
    where: { id: leadId },
    data: { status: "CONTACTED", lastContacted: new Date() },
  });

  // Schedule follow-ups
  const now = new Date();
  await prisma.followUp.createMany({
    data: [
      {
        leadId,
        scheduledAt: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        type: "followup_1",
      },
      {
        leadId,
        scheduledAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        type: "followup_2",
      },
    ],
  });

  revalidatePath("/dashboard");
  return { resendId };
}

export async function sendBulkEmails(
  leadIds: string[],
  onProgress?: (done: number) => void
) {
  await requireAuthenticated();

  const results: { leadId: string; success: boolean; error?: string }[] = [];

  for (let i = 0; i < leadIds.length; i++) {
    const leadId = leadIds[i];
    try {
      const { subject, body } = await generateEmail(leadId);
      await sendLeadEmail(leadId, subject, body);
      results.push({ leadId, success: true });
    } catch (err) {
      results.push({
        leadId,
        success: false,
        error: err instanceof Error ? err.message : "Unknown error",
      });
    }

    // Rate limiting: 1 email per second
    if (i < leadIds.length - 1) await sleep(1000);
  }

  revalidatePath("/dashboard");
  return results;
}

export async function sendFollowUpEmail(leadId: string, followUpId: string) {
  await requireAuthenticated();

  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { emails: { orderBy: { sentAt: "asc" }, take: 1 } },
  });
  if (!lead) throw new Error("Lead not found");
  if (!lead.email) throw new Error("Lead has no email address");

  const originalSubject = lead.emails[0]?.subject || "Our offer";
  const followUpCount = (
    await prisma.followUp.count({
      where: { leadId, sentAt: { not: null } },
    })
  );

  const { subject, body } = await generateFollowUpEmail({
    companyName: lead.companyName,
    followUpNumber: followUpCount + 1,
    originalSubject,
  });

  const { id: resendId } = await sendEmail({ to: lead.email, subject, body });

  await prisma.emailLog.create({
    data: { leadId, subject, body, resendId, type: "FOLLOWUP" },
  });

  await prisma.followUp.update({
    where: { id: followUpId },
    data: { sentAt: new Date() },
  });

  await prisma.lead.update({
    where: { id: leadId },
    data: { lastContacted: new Date() },
  });

  revalidatePath("/dashboard");
  return { subject, body };
}

export async function getEmailLogs(leadId: string) {
  return prisma.emailLog.findMany({
    where: { leadId },
    orderBy: { sentAt: "desc" },
  });
}
