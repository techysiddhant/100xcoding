import { Button, Heading, Link, Text } from "@react-email/components";
import { EmailLayout, colors } from "./components/email-layout";

export type AccountExistsProps = { name: string; signInUrl: string };

export const accountExistsSubject = "You already have a 100xcoding account";

/** Sent when someone signs up with an email that already has a verified account. */
export default function AccountExists({ name, signInUrl }: AccountExistsProps) {
  const firstName = name.split(" ")[0] || "there";

  return (
    <EmailLayout preview="Someone tried to create an account with this email. You already have one, so just sign in.">
      <Heading as="h1" style={{ margin: "0 0 12px", fontSize: "22px", color: colors.white }}>
        You already have an account
      </Heading>
      <Text style={{ margin: "0 0 24px", fontSize: "15px", lineHeight: "1.6", color: colors.body }}>
        Hi {firstName}, someone just tried to sign up with this email. It already has a 100xcoding account, so
        there&rsquo;s nothing new to set up. Sign in with your password to pick up where you left off.
      </Text>
      <Button
        href={signInUrl}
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
        Sign in
      </Button>
      <Text style={{ margin: "24px 0 0", fontSize: "13px", lineHeight: "1.6", color: colors.muted }}>
        If this wasn&rsquo;t you, you can ignore this email. Nothing about your account has changed.
      </Text>
      <Text style={{ margin: "16px 0 0", fontSize: "12px", lineHeight: "1.5", color: colors.faint, wordBreak: "break-all" }}>
        Button not working? Paste this into your browser:
        <br />
        <Link href={signInUrl} style={{ color: colors.brand }}>
          {signInUrl}
        </Link>
      </Text>
    </EmailLayout>
  );
}

/** Sample data for the preview server (`pnpm email:dev`). */
AccountExists.PreviewProps = {
  name: "Asha Rao",
  signInUrl: "http://localhost:3000/sign-in",
} satisfies AccountExistsProps;
