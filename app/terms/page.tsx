import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/legal-page";
import { baseOpenGraph, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for using 100xcoding and its beta.",
  alternates: { canonical: "/terms" },
  openGraph: { ...baseOpenGraph, title: "Terms of Service · 100xcoding", url: "/terms" },
};

export default function TermsPage() {
  const mail = <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>;

  return (
    <LegalPage
      title="Terms of Service"
      intro={
        <p>
          These terms are an agreement between you and 100xcoding (&ldquo;we&rdquo;, &ldquo;us&rdquo;) for
          using {site.url.replace(/^https?:\/\//, "")}, your account, and the labs (together, &ldquo;the
          service&rdquo;). By using the service, you agree to them. If you don&rsquo;t agree, please
          don&rsquo;t use it.
        </p>
      }
    >
      <h2>1. Who can use 100xcoding</h2>
      <p>
        You must be at least 18, or have permission from a parent or guardian, and able to agree to these
        terms. During the beta, we let people in a few at a time: after you sign up and verify your email,
        your account may wait for our approval before you can use the labs. We email you when it&rsquo;s
        approved.
      </p>

      <h2>2. Your account</h2>
      <ul>
        <li>Give us accurate information, and keep your email address up to date.</li>
        <li>Keep your password safe. You&rsquo;re responsible for what happens under your account.</li>
        <li>One account per person. Don&rsquo;t share, sell or transfer your account.</li>
        <li>Tell us at {mail} straight away if you think someone else has used your account.</li>
      </ul>

      <h2>3. The beta</h2>
      <p>
        The service is in an early beta. It is free during the beta. Features may change, break or
        be removed, and labs open one at a time. We may reset beta data, such as progress, if we have to. If
        we introduce paid plans later, we&rsquo;ll tell you first, and nothing will be charged without your
        clear agreement.
      </p>

      <h2>4. Fair use</h2>
      <p>When using the service, you agree not to:</p>
      <ul>
        <li>Break the law, or help anyone else do so.</li>
        <li>
          Try to get around security, rate limits, account approval or grading, or access accounts or data that
          aren&rsquo;t yours.
        </li>
        <li>
          Use the code-running sandboxes for anything other than the labs, such as mining, attacking other
          systems, or sending spam.
        </li>
        <li>Overload, scrape or disrupt the service, or use bots to create accounts.</li>
        <li>
          Copy, publish or sell our labs, test cases or official solutions, or share answers in a way that
          spoils the labs for others.
        </li>
      </ul>
      <p>We may suspend or close accounts that break these rules.</p>

      <h2>5. Your code</h2>
      <p>
        You own the code you write in the labs. You give us permission to store, run and test it, and to show
        it back to you, so we can provide the service. We won&rsquo;t publish your code without asking you
        first.
      </p>

      <h2>6. Our content</h2>
      <p>
        The labs, tickets, starter code, tests, explanations, design and the 100xcoding name and logo belong
        to us or our licensors. We give you a personal, non-transferable licence to use them for your own
        learning while you use the service. Code we publish under an open-source licence (such as on our
        GitHub) follows that licence instead.
      </p>

      <h2>7. No guarantees</h2>
      <p>
        The labs are for practice and learning. They don&rsquo;t guarantee a job, an interview result or any
        particular outcome. The service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;,
        without warranties of any kind, to the extent the law allows. We don&rsquo;t promise it will always be
        available, error-free or that results will be perfect.
      </p>

      <h2>8. Limitation of liability</h2>
      <p>
        To the extent the law allows, we aren&rsquo;t liable for indirect or consequential losses, or for lost
        data, profits or opportunities, arising from your use of the service. While the service is free, our
        total liability to you for any claim is limited to the amount you paid us in the 12 months before it
        (which during the beta is zero). Nothing in these terms limits liability that can&rsquo;t be limited
        by law.
      </p>

      <h2>9. Ending your use</h2>
      <p>
        You can stop using the service at any time and ask us to delete your account by emailing {mail}. We
        may suspend or end access if you break these terms, or if we close the beta or the service; where we
        can, we&rsquo;ll give you notice first. Sections that by their nature should continue (such as 6, 7
        and 8) still apply after your account ends.
      </p>

      <h2>10. Privacy</h2>
      <p>
        Our <Link href="/privacy-policy">Privacy Policy</Link> explains what we collect and how we use it.
      </p>

      <h2>11. Changes to these terms</h2>
      <p>
        We may update these terms as the service grows. We&rsquo;ll change the date at the top, and for
        important changes we&rsquo;ll email you before they take effect. If you keep using the service after
        that, you accept the new terms.
      </p>

      <h2>12. Governing law</h2>
      <p>
        These terms are governed by the laws of India. Any disputes will be handled by the courts of India,
        unless the law where you live gives you the right to bring a claim there.
      </p>

      <h2>13. Contact</h2>
      <p>Questions about these terms: {mail}.</p>
    </LegalPage>
  );
}
