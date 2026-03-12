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
        name: "Brak strony (PL)",
        language: "pl",
        type: "outreach",
        subject: "Profesjonalna strona dla [Nazwa firmy]",
        body: `Dzień dobry,

Zauważyłem, że [Nazwa firmy] nie posiada strony internetowej. W dzisiejszych czasach to spora strata potencjalnych klientów.

Tworzymy nowoczesne strony internetowe dopasowane do potrzeb małych i średnich firm. Efekty możecie zobaczyć tutaj: https://yourwebpage.eu/

Czy możemy porozmawiać o tym, jak możemy pomóc?

Z poważaniem,
Zespół YOURWEBPAGE.EU`,
      },
      {
        name: "Stara strona (PL)",
        language: "pl",
        type: "outreach",
        subject: "Modernizacja strony [Nazwa firmy]",
        body: `Dzień dobry,

Odwiedziłem stronę [Nazwa firmy] i zauważyłem, że wymaga ona odświeżenia. Nowoczesna strona to dziś konieczność — wpływa na zaufanie klientów i pozycję w Google.

Specjalizujemy się w redesignach, które realnie zwiększają konwersję. Portfolio: https://yourwebpage.eu/

Czy mają Państwo chwilę na krótką rozmowę?

Z poważaniem,
Zespół YOURWEBPAGE.EU`,
      },
      {
        name: "Follow-up 1 (PL)",
        language: "pl",
        type: "followup",
        subject: "Re: Nasza oferta",
        body: `Dzień dobry,

Chciałem upewnić się, że moja poprzednia wiadomość dotarła. Czy mają Państwo chwilę, żeby omówić, jak moglibyśmy pomóc z Państwa stroną internetową?

Z poważaniem,
Zespół YOURWEBPAGE.EU`,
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
