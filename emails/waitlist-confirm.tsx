import { Button, Heading, Link, Text } from "@react-email/components";
import { EmailLayout, colors } from "./components/email-layout";

export type WaitlistConfirmProps = { url: string; validHours: number };

export const waitlistConfirmSubject = "Confirm your spot on the 100xcoding waitlist";

export default function WaitlistConfirm({ url, validHours }: WaitlistConfirmProps) {
  const hours = `${validHours} hour${validHours === 1 ? "" : "s"}`;

  return (
    <EmailLayout preview={`One click to confirm your email and save your spot. The link expires in ${hours}.`}>
      <Heading as="h1" style={{ margin: "0 0 12px", fontSize: "22px", color: colors.white }}>
        Confirm your email
      </Heading>
      <Text style={{ margin: "0 0 24px", fontSize: "15px", lineHeight: "1.6", color: colors.body }}>
        You asked to join the 100xcoding waitlist. Confirm this is your email so we can send your
        beta invite here.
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
        Confirm my email
      </Button>
      <Text style={{ margin: "24px 0 0", fontSize: "13px", lineHeight: "1.6", color: colors.muted }}>
        This link expires in <strong style={{ color: colors.body }}>{hours}</strong>. If you didn&rsquo;t
        ask to join, ignore this email and you won&rsquo;t be added.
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
WaitlistConfirm.PreviewProps = {
  url: "http://localhost:3000/waitlist/confirm?token=preview",
  validHours: 2,
} satisfies WaitlistConfirmProps;
