"use server";
import { EmailTemplate } from "@/components/email-template";
import { env } from "@/env";
import { Resend } from "resend";

const resend = new Resend(env.RESEND_API_KEY);

export const sendEmail = async ({
  to,
  subject,
  url,
}: {
  to: string;
  subject: string;
  url: string;
}) => {
  try {
    const { data, error } = await resend.emails.send({
      from: env.RESEND_EMAIL,
      to: to,
      subject: subject,
      react: await EmailTemplate({ firstName: "John", url }),
    });
    console.log(data, error);
    if (error) {
      return {
        success: false,
        error,
      };
    }

    return {
      success: true,
      messageId: data?.id,
    };
  } catch (error) {
    console.error("C", error);
    return {
      success: false,
      error,
    };
  }
};
