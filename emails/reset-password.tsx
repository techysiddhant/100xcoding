import { Button, Heading, Link, Text } from "@react-email/components";
import { EmailLayout, colors } from "./components/email-layout";

export type ResetPasswordProps = { name: string; url: string; validHours: number };

export const resetPasswordSubject = "Reset your 100xcoding password";

export default function ResetPassword({ name, url, validHours }: ResetPasswordProps) {
  const firstName = name.split(" ")[0] || "there";
  const hours = `${validHours} hour${validHours === 1 ? "" : "s"}`;

  return (
    <EmailLayout preview={`Choose a new password for 100xcoding. The link expires in ${hours}.`}>
      <Heading as="h1" style={{ margin: "0 0 12px", fontSize: "22px", color: colors.white }}>
        Choose a new password
      </Heading>
      <Text style={{ margin: "0 0 24px", fontSize: "15px", lineHeight: "1.6", color: colors.body }}>
        Hi {firstName}, someone asked to reset the password for your account. If it was you,
        choose a new one below.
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
        Choose a new password
      </Button>
      <Text style={{ margin: "24px 0 0", fontSize: "13px", lineHeight: "1.6", color: colors.muted }}>
        This link expires in <strong style={{ color: colors.body }}>{hours}</strong> and works once. If you
        didn&rsquo;t ask for it, ignore this email. Your password stays the same.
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
ResetPassword.PreviewProps = {
  name: "Asha Rao",
  url: "http://localhost:3000/reset-password?token=preview",
  validHours: 1,
} satisfies ResetPasswordProps;
