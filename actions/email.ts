"use server";
import { EmailTemplate } from "@/components/email-template";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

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
      from: process.env.RESEND_EMAIL as string,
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
