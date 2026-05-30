"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getTemplates() {
  return prisma.template.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createTemplate(data: {
  name: string;
  language: string;
  subject: string;
  body: string;
  type: string;
}) {
  const template = await prisma.template.create({ data });
  revalidatePath("/templates");
  return template;
}

export async function updateTemplate(
  id: string,
  data: Partial<{
    name: string;
    language: string;
    subject: string;
    body: string;
    type: string;
  }>
) {
  const template = await prisma.template.update({ where: { id }, data });
  revalidatePath("/templates");
  return template;
}

export async function deleteTemplate(id: string) {
  await prisma.template.delete({ where: { id } });
  revalidatePath("/templates");
}

export async function seedDefaultTemplates() {
  const count = await prisma.template.count();
  if (count > 0) return;

  await prisma.template.createMany({
    data: [
      {
        name: "No website (EN)",
        language: "en",
        type: "outreach",
        subject: "Professional website for [Company Name]",
        body: `Hello,

I noticed that [Company Name] doesn't have a website. These days, that means missing out on a lot of potential customers.

We build modern websites tailored to the needs of small and medium businesses. You can see our work here: https://yourwebpage.eu/

Could we talk about how we can help?

Best regards,
YOURWEBPAGE.EU Team`,
      },
      {
        name: "Old website (EN)",
        language: "en",
        type: "outreach",
        subject: "Modernizing the website for [Company Name]",
        body: `Hello,

I visited the [Company Name] website and noticed it could use a refresh. A modern website is a must today — it affects customer trust and your ranking on Google.

We specialize in redesigns that genuinely boost conversion. Portfolio: https://yourwebpage.eu/

Would you have a moment for a quick chat?

Best regards,
YOURWEBPAGE.EU Team`,
      },
      {
        name: "Follow-up 1 (EN)",
        language: "en",
        type: "followup",
        subject: "Re: Our offer",
        body: `Hello,

I wanted to make sure my previous message reached you. Would you have a moment to discuss how we could help with your website?

Best regards,
YOURWEBPAGE.EU Team`,
      },
      {
        name: "Outreach (EN)",
        language: "en",
        type: "outreach",
        subject: "Website for [Company Name]",
        body: `Hello,

I came across [Company Name] and noticed your online presence could be significantly improved.

We build modern, high-converting websites for businesses like yours. Check our portfolio: https://yourwebpage.eu/

Would you be open to a quick chat?

Best regards,
YOURWEBPAGE.EU Team`,
      },
    ],
  });
}
