import { Button, Heading, Link, Text } from "@react-email/components";
import { EmailLayout, colors } from "./components/email-layout";

export type VerifyEmailProps = { name: string; url: string; validHours: number };

export const verifyEmailSubject = "Verify your email for 100xcoding";

export default function VerifyEmail({ name, url, validHours }: VerifyEmailProps) {
  const firstName = name.split(" ")[0] || "there";
  const hours = `${validHours} hour${validHours === 1 ? "" : "s"}`;

  return (
    <EmailLayout preview={`Confirm your email to finish setting up 100xcoding. The link expires in ${hours}.`}>
      <Heading as="h1" style={{ margin: "0 0 12px", fontSize: "22px", color: colors.white }}>
        Verify your email
      </Heading>
      <Text style={{ margin: "0 0 24px", fontSize: "15px", lineHeight: "1.6", color: colors.body }}>
        Hi {firstName}, confirm your email to finish setting up your account.
      </Text>
      <Button
        href={url}
        style={{
          backgroundColor: colors.white,
          color: colors.page,
          fontWeight: 600,
          fontSize: "14px",
          padding: "12px 20px",
          borderRadius: "10px",
          textDecoration: "none",
        }}
      >
        Verify email
      </Button>
      <Text style={{ margin: "24px 0 0", fontSize: "13px", lineHeight: "1.6", color: colors.muted }}>
        This link expires in <strong style={{ color: colors.body }}>{hours}</strong>. If you didn&rsquo;t
        create this account, ignore this email and nothing will happen.
      </Text>
      <Text style={{ margin: "16px 0 0", fontSize: "12px", lineHeight: "1.5", color: colors.faint, wordBreak: "break-all" }}>
        Button not working? Paste this into your browser:
        <br />
        <Link href={url} style={{ color: colors.brand }}>
          {url}
        </Link>
      </Text>
    </EmailLayout>
  );
}

/** Sample data for the preview server (`pnpm email:dev`). */
VerifyEmail.PreviewProps = {
  name: "Asha Rao",
  url: "http://localhost:3000/api/auth/verify-email?token=preview",
  validHours: 2,
} satisfies VerifyEmailProps;
