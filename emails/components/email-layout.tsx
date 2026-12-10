import type { ReactNode } from "react";
import { Body, Container, Head, Hr, Html, Preview, Section, Text } from "@react-email/components";

/** Brand colours, kept in one place for every email. */
export const colors = {
  page: "#0b0b0e",
  card: "#141418",
  border: "#26262c",
  white: "#ffffff",
  body: "#c4c4cc",
  muted: "#8b8b95",
  faint: "#6b6b75",
  brand: "#9d7bff",
};

const font =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

/** Shared frame for 100xcoding emails: dark page, card, wordmark and footer. */
export function EmailLayout({ preview, children }: { preview: string; children: ReactNode }) {
  return (
    <Html lang="en">
      <Head>
        <meta name="color-scheme" content="dark" />
        <meta name="supported-color-schemes" content="dark" />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={{ margin: 0, backgroundColor: colors.page, fontFamily: font, padding: "32px 16px" }}>
        <Container
          style={{
            maxWidth: "480px",
            backgroundColor: colors.card,
            border: `1px solid ${colors.border}`,
            borderRadius: "16px",
            padding: "32px",
          }}
        >
          <Text style={{ margin: "0 0 24px", fontSize: "18px", fontWeight: 700, color: colors.white, letterSpacing: "-0.5px" }}>
            <span style={{ color: colors.brand }}>{"{x}"}</span> 100<span style={{ color: colors.brand }}>x</span>
            <span style={{ color: "#a1a1aa", fontWeight: 500 }}>coding</span>
          </Text>
          {children}
        </Container>
        <Section style={{ maxWidth: "480px", margin: "0 auto" }}>
          <Hr style={{ borderColor: "transparent", margin: "8px 0" }} />
          <Text style={{ margin: 0, textAlign: "center", fontSize: "12px", color: colors.faint }}>
            100xcoding · Practise the real work. Become a better developer.
          </Text>
        </Section>
      </Body>
    </Html>
  );
}
