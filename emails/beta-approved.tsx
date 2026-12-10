import { Button, Heading, Link, Text } from "@react-email/components";
import { EmailLayout, colors } from "./components/email-layout";

export type BetaApprovedProps = {
  name: string;
  signInUrl: string;
  feedbackEmail: string;
  /** Graded submits per chapter right now (0 = unlimited). */
  submitLimit: number;
};

export const betaApprovedSubject = "You're in: your 100xcoding account is ready";

const body = { margin: "0 0 16px", fontSize: "15px", lineHeight: "1.6", color: colors.body } as const;

/**
 * Sent when an admin approves an account that was waiting (on /admin/users). Says nothing
 * about a limit or how many people are in: that's admin-only.
 */
export default function BetaApproved({ name, signInUrl, feedbackEmail, submitLimit }: BetaApprovedProps) {
  const firstName = name.split(/\s+/)[0] || "there";
  return (
    <EmailLayout preview="Your 100xcoding account is approved. Sign in and start your first lab.">
      <Heading as="h1" style={{ margin: "0 0 12px", fontSize: "22px", color: colors.white }}>
        You&rsquo;re in, {firstName}
      </Heading>
      <Text style={body}>
        Your 100xcoding account is approved, so you can start right away. Each lab is a short course of real bugs from a
        product team, one per chapter: fix it in the browser, then get graded by hidden tests.
      </Text>
      {submitLimit > 0 ? (
        <Text style={{ ...body, margin: "0 0 24px" }}>
          <strong style={{ color: colors.white }}>One thing to know:</strong> press{" "}
          <strong style={{ color: colors.white }}>Run</strong> as often as you like, but{" "}
          <strong style={{ color: colors.white }}>graded submits are limited</strong> (the Submit button shows how many
          you have left). Submit when you&rsquo;re confident.
        </Text>
      ) : (
        <Text style={{ ...body, margin: "0 0 24px" }}>
          Press <strong style={{ color: colors.white }}>Run</strong> to check your fix as you go, and{" "}
          <strong style={{ color: colors.white }}>Submit</strong> when you&rsquo;re ready to be graded.
        </Text>
      )}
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
        Found a bug, or something felt off? Write to{" "}
        <Link href={`mailto:${feedbackEmail}`} style={{ color: colors.brand }}>
          {feedbackEmail}
        </Link>
        . We read everything during the beta.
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
BetaApproved.PreviewProps = {
  name: "Asha Rao",
  signInUrl: "http://localhost:3000/sign-in?next=/dashboard",
  feedbackEmail: "hello@100xcoding.com",
  submitLimit: 1,
} satisfies BetaApprovedProps;
