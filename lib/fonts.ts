import { Anton, Geist_Mono, Manrope } from "next/font/google";

const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
});

// Condensed poster type, used only on lab cover art and the full-page messages.
const anton = Anton({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Classes for <html>. Shared by the root layout and the crash screen, which draws its own document. */
export const fontVariables = `${manrope.variable} ${anton.variable} ${geistMono.variable}`;
