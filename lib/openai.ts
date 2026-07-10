import OpenAI from "openai";
import { DEFAULT_SEARCH_COUNTRY } from "@/lib/search-defaults";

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
      ? "the company doesn't have a website"
      : websiteQuality === "OLD"
      ? "the company has an old, outdated website"
      : websiteQuality === "BAD"
      ? "the company has a poor website that needs modernizing"
      : "the company has a website";

  const prompt = `Write a short, professional and compelling cold email in English to the company "${companyName}".

Context:
- Industry: ${industry || "unspecified"}
- Country: ${country || DEFAULT_SEARCH_COUNTRY}
- Website situation: ${websiteContext}
${website ? `- Current website: ${website}` : ""}

Email rules:
1. Short (max 5-6 sentences in the body)
2. Professional tone, but human
3. Mention their specific website situation
4. Strong call to action (CTA)
5. Invite them to check the portfolio at https://preiumly.com/
6. Don't use templated phrases like "I hope this email finds you well"
7. Sign as "PREIUMLY.COM Team"

Respond in JSON format:
{
  "subject": "email subject",
  "body": "email body"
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

  const prompt = `Write a short follow-up email in English to the company "${companyName}".

This is follow-up number ${followUpNumber} (after ${followUpNumber === 1 ? "3" : "7"} days without a reply).
Original subject: ${originalSubject}

Rules:
1. Very short (2-3 sentences)
2. Friendly, not pushy
3. Reference the previous message
4. One CTA
5. Sign as "PREIUMLY.COM Team"

JSON format:
{
  "subject": "Re: ${originalSubject}",
  "body": "body"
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
