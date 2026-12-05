import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/legal-page";
import { baseOpenGraph, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What 100xcoding collects, why, who processes it, and how to get it deleted.",
  alternates: { canonical: "/privacy-policy" },
  openGraph: { ...baseOpenGraph, title: "Privacy Policy · 100xcoding", url: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  const mail = <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>;

  return (
    <LegalPage
      title="Privacy Policy"
      intro={
        <p>
          100xcoding (&ldquo;we&rdquo;, &ldquo;us&rdquo;) runs {site.url.replace(/^https?:\/\//, "")}, a
          platform of hands-on coding labs. This policy explains what we collect, why, and the choices you
          have. The short version: we collect as little as we can, we don&rsquo;t sell your data, and we
          don&rsquo;t use advertising trackers. We use Google Analytics to understand how the site is used.
        </p>
      }
    >
      <h2>1. What we collect</h2>
      <h3>When you join the waitlist</h3>
      <ul>
        <li>Your <strong>email address</strong>.</li>
        <li>Which form you used (for example, the top or bottom of the page).</li>
        <li>When you joined and when you confirmed your email.</li>
      </ul>

      <h3>When you create an account</h3>
      <ul>
        <li>Your <strong>name</strong> and <strong>email address</strong>.</li>
        <li>
          Your <strong>password</strong>, stored only as a secure one-way hash. We can&rsquo;t see or
          recover it.
        </li>
        <li>Whether you have verified your email.</li>
        <li>
          For each signed-in session: your <strong>IP address</strong> and <strong>browser type</strong>
          (user agent), so we can keep accounts secure and spot misuse.
        </li>
      </ul>

      <h3>When you use the labs</h3>
      <p>
        As the labs open, we&rsquo;ll store the code you write and submit, and your results, so you can see
        your progress. We&rsquo;ll update this policy before we start collecting anything new.
      </p>

      <h3>Analytics</h3>
      <p>
        We use Google Analytics to count visits and see which pages are useful. It records the pages you
        view, roughly where you are (country or city), your device and browser, and how you reached us. It
        uses cookies to tell visits apart (see section 3). Google Analytics doesn&rsquo;t store your IP
        address, and we don&rsquo;t send it your name, email or account details. We keep it off the
        waitlist confirmation and admin pages.
      </p>

      <h3>Error reports</h3>
      <p>
        When something breaks, we send an error report to our error monitoring provider (see section 4).
        Those reports describe the error, the page and your browser, but not your IP address or account
        details.
      </p>

      <h3>What we don&rsquo;t use</h3>
      <p>
        We don&rsquo;t use advertising or social media trackers, and we don&rsquo;t use Google Analytics for
        ads or share its data for advertising. Fonts are served from our own site.
      </p>

      <h2>2. Why we use it</h2>
      <ul>
        <li>To run the waitlist and send you a confirmation email and, later, your beta invite.</li>
        <li>To create and secure your account, verify your email and keep you signed in.</li>
        <li>To prevent abuse, such as spam sign-ups, by limiting how often a form can be used.</li>
        <li>To answer you when you contact us.</li>
        <li>To meet our legal obligations.</li>
      </ul>
      <p>
        We only send emails you&rsquo;d expect: confirmations, verification links, your invite, and important
        notices about your account or these policies. We don&rsquo;t send marketing emails without asking
        first.
      </p>

      <h2>3. Cookies</h2>
      <p>We use two kinds of cookies:</p>
      <ul>
        <li>
          <strong>Essential cookies</strong> keep you signed in and protect your session. If you block them,
          you won&rsquo;t be able to sign in.
        </li>
        <li>
          <strong>Analytics cookies</strong> (<code>_ga</code> and <code>_ga_*</code>), set by Google
          Analytics to tell visits apart. They last up to 2 years and are not used for advertising.
        </li>
      </ul>
      <p>
        You can block or delete cookies in your browser settings, or install Google&rsquo;s{" "}
        <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener noreferrer" target="_blank">
          opt-out browser add-on
        </a>
        . Blocking analytics cookies doesn&rsquo;t affect the rest of the site.
      </p>

      <h2>4. Who processes your data</h2>
      <p>We don&rsquo;t sell, rent or trade your personal data. We use these providers to run the service:</p>
      <ul>
        <li>
          <strong>Resend</strong>, to send our emails (your email address and the message).
        </li>
        <li>
          <strong>Neon</strong>, to host our database (all the data above). It runs on Amazon Web Services
          in the Singapore region.
        </li>
        <li>
          <strong>Google Analytics</strong> (Google), to measure how the site is used: pages viewed,
          approximate location, device and browser. See{" "}
          <a href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">
            Google&rsquo;s Privacy Policy
          </a>
          .
        </li>
        <li>
          <strong>Sentry</strong>, for error monitoring: technical details about errors and slow pages, such
          as the page, browser and stack trace. We turn off sending IP addresses and user details.
        </li>
        <li>
          <strong>Our hosting provider</strong>, which serves the website and may keep short-lived server
          logs, including IP addresses.
        </li>
      </ul>
      <p>
        These providers may store or process data outside your country. They only handle it to provide their
        service to us. We may also share information if the law requires it, or to protect our users or the
        service from fraud or abuse.
      </p>

      <h2>5. How long we keep it</h2>
      <ul>
        <li>
          <strong>Waitlist:</strong> until the beta opens to you and you create an account, or until you ask
          us to remove you.
        </li>
        <li>
          <strong>Unverified accounts:</strong> may be deleted once the verification link expires (after 2
          hours).
        </li>
        <li>
          <strong>Accounts:</strong> for as long as your account is open. When you ask us to delete it, we delete your
          personal data within 30 days, unless the law requires us to keep something longer.
        </li>
        <li>
          <strong>Sessions:</strong> until they expire or you sign out.
        </li>
        <li>
          <strong>Analytics:</strong> Google Analytics keeps visit data for up to 14 months, then deletes it.
        </li>
      </ul>

      <h2>6. Your rights</h2>
      <p>You can ask us to:</p>
      <ul>
        <li>Tell you what personal data we hold about you and give you a copy.</li>
        <li>Correct anything that&rsquo;s wrong.</li>
        <li>Delete your data, or remove you from the waitlist.</li>
        <li>Stop sending you emails (except essential account messages while your account is open).</li>
      </ul>
      <p>
        Email {mail} from the address you used with us, and we&rsquo;ll reply within 30 days. Depending on
        where you live, you may also have the right to complain to your local data protection authority.
      </p>

      <h2>7. Security</h2>
      <p>
        We protect your data with encrypted connections (HTTPS), hashed passwords, one-time links that expire,
        and limits on repeated attempts. No system is perfectly secure, so if we ever learn of a breach that
        affects you, we&rsquo;ll tell you promptly.
      </p>

      <h2>8. Children</h2>
      <p>
        100xcoding is not meant for children. You must be at least 18, or have permission from a parent or
        guardian, to use it. If you think a child has given us their data, contact us and we&rsquo;ll delete
        it.
      </p>

      <h2>9. Changes to this policy</h2>
      <p>
        If we change this policy, we&rsquo;ll update the date at the top. For important changes, we&rsquo;ll
        email you before they take effect.
      </p>

      <h2>10. Contact</h2>
      <p>
        Questions or requests about your privacy: {mail}. See also our <Link href="/terms">Terms</Link>.
      </p>
    </LegalPage>
  );
}
