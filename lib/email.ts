import "server-only";
import type { ReactElement } from "react";
import { Resend } from "resend";
import { env } from "./env";

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

type Email = { to: string; subject: string; react: ReactElement };

/**
 * Render a React Email template and send it through Resend, as HTML plus a plain-text copy.
 * Without RESEND_API_KEY: in development the plain-text email is printed to the server
 * console (so you can click the link locally); in production it fails loudly.
 */
export async function sendEmail({ to, subject, react }: Email) {
  // Loaded on first send, so importing this module stays cheap (scripts, server components).
  const { render } = await import("@react-email/components");
  const [html, text] = await Promise.all([render(react), render(react, { plainText: true })]);

  if (!resend) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RESEND_API_KEY is not set; cannot send email.");
    }
    console.info(`\n[email:dev] To: ${to}\n[email:dev] Subject: ${subject}\n${text}\n`);
    return;
  }

  const { data, error } = await resend.emails.send({ from: env.EMAIL_FROM, to, subject, html, text });
  if (error) {
    console.error(`[email] Resend refused "${subject}": ${error.name}: ${error.message}`);
    throw new Error(`Resend failed: ${error.name}: ${error.message}`);
  }
  // The Resend id lets you look the message up in Resend's dashboard (Emails) to see if it was delivered.
  console.info(`[email] sent "${subject}" (Resend id ${data?.id})`);
}
