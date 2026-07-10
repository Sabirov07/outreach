"use server";

import { prisma } from "@/lib/prisma";
import { requireAuthenticated } from "@/lib/auth-server";
import { revalidatePath } from "next/cache";

const DEFAULT_TEMPLATES = [
  {
    name: "No website (EN)",
    language: "en",
    type: "outreach",
    subject: "Professional website for [Company Name]",
    body: `Hello,

I noticed that [Company Name] doesn't have a website yet. For many customers, that makes it harder to trust the business or take the next step.

We build modern websites tailored to small and medium businesses, with clear messaging, mobile-friendly design, and fast launch times. You can see our work here: https://preiumly.com/

Would you be open to a quick conversation about what a simple, professional site could look like for [Company Name]?

Best regards,
PREIUMLY.COM Team`,
  },
  {
    name: "Old website refresh (EN)",
    language: "en",
    type: "outreach",
    subject: "Refreshing the website for [Company Name]",
    body: `Hello,

I visited the [Company Name] website and noticed it could use a refresh. A modern website can improve trust, make services easier to understand, and help more visitors become customers.

We specialize in redesigns that are clean, fast, and focused on conversion. Portfolio: https://preiumly.com/

Would you have a moment this week for a quick chat?

Best regards,
PREIUMLY.COM Team`,
  },
  {
    name: "Conversion-focused redesign (EN)",
    language: "en",
    type: "outreach",
    subject: "Could [Company Name]'s website convert more visitors?",
    body: `Hello,

I came across [Company Name] and wanted to reach out because your website could likely turn more visitors into inquiries with a clearer structure and stronger calls to action.

At Preiumly, we build polished, high-converting websites for growing businesses. You can review examples here: https://preiumly.com/

Would it be worth a quick call to see where the biggest improvements might be?

Best regards,
PREIUMLY.COM Team`,
  },
  {
    name: "Local business website (EN)",
    language: "en",
    type: "outreach",
    subject: "Website support for [Company Name]",
    body: `Hello,

I found [Company Name] while looking at local businesses and thought a stronger website could help more customers understand your services and contact you easily.

We create clear, mobile-friendly websites that help businesses look credible and generate more leads. Our portfolio is here: https://preiumly.com/

Could we send over a few ideas for improving your online presence?

Best regards,
PREIUMLY.COM Team`,
  },
  {
    name: "Service business outreach (EN)",
    language: "en",
    type: "outreach",
    subject: "More inquiries from the [Company Name] website",
    body: `Hello,

I noticed [Company Name] offers services where trust and clear information matter a lot before a customer reaches out.

We help service businesses create websites that explain their offer clearly, look professional on mobile, and make contacting the team simple. You can see examples here: https://preiumly.com/

Would you be open to discussing a few quick improvements?

Best regards,
PREIUMLY.COM Team`,
  },
  {
    name: "Restaurant or cafe outreach (EN)",
    language: "en",
    type: "outreach",
    subject: "A cleaner online presence for [Company Name]",
    body: `Hello,

I came across [Company Name] and wanted to reach out because restaurants and cafes often lose potential guests when menus, photos, opening hours, or booking details are hard to find.

We build simple, beautiful websites that make it easier for customers to choose, book, or visit. You can see our work here: https://preiumly.com/

Would you like us to share a few ideas for [Company Name]?

Best regards,
PREIUMLY.COM Team`,
  },
  {
    name: "Quick audit offer (EN)",
    language: "en",
    type: "outreach",
    subject: "Quick website audit for [Company Name]",
    body: `Hello,

I noticed a few opportunities where [Company Name]'s online presence could be clearer and more effective.

We can put together a short website audit with practical suggestions around design, mobile experience, speed, and conversion. Our work: https://preiumly.com/

Would you like me to send over a quick audit?

Best regards,
PREIUMLY.COM Team`,
  },
  {
    name: "New business presence (EN)",
    language: "en",
    type: "outreach",
    subject: "Building a stronger online presence for [Company Name]",
    body: `Hello,

I found [Company Name] and thought this might be a good time to strengthen how the business appears online.

We help businesses launch modern websites that look trustworthy, explain the offer clearly, and make it easy for customers to get in touch. You can see examples here: https://preiumly.com/

Would you be open to a short intro call?

Best regards,
PREIUMLY.COM Team`,
  },
  {
    name: "Follow-up 1 (EN)",
    language: "en",
    type: "followup",
    subject: "Re: Website for [Company Name]",
    body: `Hello,

Just wanted to make sure my previous message reached you.

Would it be useful if we sent a few quick ideas for improving [Company Name]'s website or online presence?

Best regards,
PREIUMLY.COM Team`,
  },
  {
    name: "Follow-up 2 (EN)",
    language: "en",
    type: "followup",
    subject: "Re: Website for [Company Name]",
    body: `Hello,

I know timing can be busy, so I wanted to follow up one last time.

If improving the [Company Name] website is something you are considering, we would be happy to share a few practical suggestions. Our portfolio is here: https://preiumly.com/

Best regards,
PREIUMLY.COM Team`,
  },
  {
    name: "Soft close (EN)",
    language: "en",
    type: "followup",
    subject: "Should I close this for now?",
    body: `Hello,

I haven't heard back, so I do not want to keep filling your inbox.

If a new or improved website becomes relevant for [Company Name], you can always find us here: https://preiumly.com/

Best regards,
PREIUMLY.COM Team`,
  },
];

export async function getTemplates() {
  const templates = await prisma.template.findMany({
    orderBy: { createdAt: "desc" },
  });

  return templates.sort((a, b) => {
    const languageRank = (language: string) => (language === "en" ? 0 : 1);
    const typeRank = (type: string) => (type === "outreach" ? 0 : 1);

    return (
      languageRank(a.language) - languageRank(b.language) ||
      typeRank(a.type) - typeRank(b.type) ||
      b.createdAt.getTime() - a.createdAt.getTime()
    );
  });
}

export async function createTemplate(data: {
  name: string;
  language: string;
  subject: string;
  body: string;
  type: string;
}) {
  await requireAuthenticated();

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
  await requireAuthenticated();

  const template = await prisma.template.update({ where: { id }, data });
  revalidatePath("/templates");
  return template;
}

export async function deleteTemplate(id: string) {
  await requireAuthenticated();

  await prisma.template.delete({ where: { id } });
  revalidatePath("/templates");
}

export async function seedDefaultTemplates() {
  await requireAuthenticated();

  const existingTemplates = await prisma.template.findMany({
    select: { name: true, language: true },
  });
  const existingKeys = new Set(
    existingTemplates.map((template) => `${template.language}:${template.name}`)
  );
  const missingTemplates = DEFAULT_TEMPLATES.filter(
    (template) => !existingKeys.has(`${template.language}:${template.name}`)
  );

  if (missingTemplates.length === 0) return;

  await prisma.template.createMany({ data: missingTemplates });
  revalidatePath("/templates");
}
