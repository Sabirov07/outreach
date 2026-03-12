import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface GenerateEmailParams {
  companyName: string;
  industry?: string | null;
  websiteQuality: string;
  country?: string | null;
  website?: string | null;
}

export async function generateColdEmail(params: GenerateEmailParams): Promise<{
  subject: string;
  body: string;
}> {
  const { companyName, industry, websiteQuality, country, website } = params;

  const websiteContext =
    websiteQuality === "NO_WEBSITE"
      ? "firma nie posiada strony internetowej"
      : websiteQuality === "OLD"
      ? "firma posiada starą, przestarzałą stronę internetową"
      : websiteQuality === "BAD"
      ? "firma posiada słabą stronę internetową, która wymaga modernizacji"
      : "firma posiada stronę internetową";

  const prompt = `Napisz krótki, profesjonalny i przekonujący cold email po polsku do firmy "${companyName}".

Kontekst:
- Branża: ${industry || "nieokreślona"}
- Kraj: ${country || "Polska"}
- Sytuacja strony: ${websiteContext}
${website ? `- Obecna strona: ${website}` : ""}

Zasady emaila:
1. Krótki (max 5-6 zdań w treści)
2. Profesjonalny ton, ale ludzki
3. Wspomnij konkretnie o ich sytuacji ze stroną
4. Mocne wezwanie do działania (CTA)
5. Zaproś do sprawdzenia portfolio na https://yourwebpage.eu/
6. Nie używaj szablonowych fraz jak "Mam nadzieję, że ten email zastaje Cię w dobrym nastroju"
7. Podpisz jako "Zespół YOURWEBPAGE.EU"

Odpowiedz w formacie JSON:
{
  "subject": "temat emaila",
  "body": "treść emaila"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No response from OpenAI");

  return JSON.parse(content);
}

export async function generateFollowUpEmail(params: {
  companyName: string;
  followUpNumber: number;
  originalSubject: string;
}): Promise<{ subject: string; body: string }> {
  const { companyName, followUpNumber, originalSubject } = params;

  const prompt = `Napisz krótki follow-up email po polsku do firmy "${companyName}".

To jest follow-up numer ${followUpNumber} (po ${followUpNumber === 1 ? "3" : "7"} dniach bez odpowiedzi).
Oryginalny temat: ${originalSubject}

Zasady:
1. Bardzo krótki (2-3 zdania)
2. Przyjazny, nie nachalny
3. Nawiąż do poprzedniej wiadomości
4. Jeden CTA
5. Podpisz jako "Zespół YOURWEBPAGE.EU"

Format JSON:
{
  "subject": "Re: ${originalSubject}",
  "body": "treść"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No response from OpenAI");

  return JSON.parse(content);
}
