import type { Metadata, Viewport } from "next";
import { Anton, Geist_Mono, Manrope } from "next/font/google";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { DevAgentation } from "@/components/dev/agentation";
import { Toaster } from "@/components/ui/sonner";
import { baseOpenGraph, site } from "@/lib/site";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
});

// Condensed poster type, used only on lab cover art.
const anton = Anton({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: [...site.keywords],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  category: "education",
  openGraph: baseOpenGraph,
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.shortDescription,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { email: false, address: false, telephone: false },
};

export const viewport: Viewport = {
  themeColor: site.themeColor,
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${manrope.variable} ${anton.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-zinc-950">
        {children}
        <Toaster theme="dark" position="bottom-center" />
        <GoogleAnalytics />
        <DevAgentation />
      </body>
    </html>
  );
}
