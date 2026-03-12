import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY);

export const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || "outreach@yourwebpage.eu";

export async function sendEmail({
  to,
  subject,
  body,
}: {
  to: string;
  subject: string;
  body: string;
}): Promise<{ id: string }> {
  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject,
    text: body,
    html: body.replace(/\n/g, "<br>"),
  });

  if (error) throw new Error(error.message);
  if (!data) throw new Error("No data returned from Resend");

  return { id: data.id };
}
