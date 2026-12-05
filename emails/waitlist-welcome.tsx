import { Heading, Link, Text } from "@react-email/components";
import { EmailLayout, colors } from "./components/email-layout";

export type WaitlistWelcomeProps = { siteUrl: string };

export const waitlistWelcomeSubject = "You're on the 100xcoding waitlist";

export default function WaitlistWelcome({ siteUrl }: WaitlistWelcomeProps) {
  const paragraph = { margin: "0 0 16px", fontSize: "15px", lineHeight: "1.6", color: colors.body };

  return (
    <EmailLayout preview="Your seat is saved. React Interview Labs opens first, and we'll email you when it's your turn.">
      <Heading as="h1" style={{ margin: "0 0 12px", fontSize: "22px", color: colors.white }}>
        You&rsquo;re on the list
      </Heading>
      <Text style={paragraph}>
        Thanks for joining. 100xcoding is a place to become a better developer by doing: hands-on
        labs built from real bugs, in a real editor.
      </Text>
      <Text style={paragraph}>
        The first lab is <strong style={{ color: colors.white }}>React Interview Labs</strong>. The beta
        opens in small batches, and we&rsquo;ll email you an invite as soon as your seat is ready.
      </Text>
      <Text style={{ ...paragraph, margin: "0" }}>
        Until then, take a look at{" "}
        <Link href={`${siteUrl}/#labs`} style={{ color: colors.brand }}>
          the labs we&rsquo;re planning
        </Link>
        .
      </Text>
      <Text style={{ margin: "24px 0 0", fontSize: "13px", lineHeight: "1.6", color: colors.muted }}>
        Didn&rsquo;t sign up? Ignore this email. We won&rsquo;t write again unless you have an invite.
      </Text>
    </EmailLayout>
  );
}

/** Sample data for the preview server (`pnpm email:dev`). */
WaitlistWelcome.PreviewProps = { siteUrl: "http://localhost:3000" } satisfies WaitlistWelcomeProps;
