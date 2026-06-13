import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aifreshwire.com"),
  title: "AIFreshWire — Latest AI News, Model Releases, Research & Policy",
  description: "AIFreshWire tracks the latest AI news, model releases, research papers, tools, funding, and policy updates with source evidence, Signal Scores, and Confidence Scores.",
  openGraph: {
    title: "AIFreshWire — Latest AI News, Model Releases, Research & Policy",
    description: "AIFreshWire tracks the latest AI news, model releases, research papers, tools, funding, and policy updates with source evidence, Signal Scores, and Confidence Scores.",
    siteName: "AIFreshWire",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AIFreshWire — Latest AI News, Model Releases, Research & Policy",
    description: "AIFreshWire tracks the latest AI news, model releases, research papers, tools, funding, and policy updates with source evidence, Signal Scores, and Confidence Scores.",
  },
};

import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { AiStockTicker } from "@/components/market/AiStockTicker";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-signal-cyan selection:text-black">
        <SiteHeader />
        <AiStockTicker />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
