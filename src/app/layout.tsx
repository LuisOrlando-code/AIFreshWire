import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "optional",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "optional",
});

import { siteMetadata } from "@/lib/seo/siteMetadata";

export const metadata: Metadata = {
  metadataBase: new URL(siteMetadata.url),
  title: siteMetadata.title,
  description: siteMetadata.description,
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    title: "AIFreshWire — Latest AI News Ranked by What Matters",
    description: "A source-bound AI briefing layer for model releases, research, company moves, tools, funding, and policy shifts.",
    url: siteMetadata.url,
    siteName: siteMetadata.name,
    type: "website",
    images: [
      {
        url: siteMetadata.ogImage,
        width: 1200,
        height: 630,
        alt: "AIFreshWire homepage showing latest AI news ranked by Signal Score and Source Confidence.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AIFreshWire — Latest AI News Ranked by What Matters",
    description: "Track what changed in AI today with source evidence, Signal Scores, and Source Confidence.",
    images: [siteMetadata.ogImage],
  },
};

import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { AiStockTicker } from "@/components/market/AiStockTicker";

import { headers } from 'next/headers'
import Script from 'next/script';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerStore = await headers();
  const nonce = headerStore.get('x-nonce') || undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: siteMetadata.name,
        url: siteMetadata.url,
        logo: `${siteMetadata.url}/icon-512.png`,
      },
      {
        "@type": "WebSite",
        name: siteMetadata.name,
        url: siteMetadata.url,
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteMetadata.url}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased dark`}
      suppressHydrationWarning
    >
      <head>
        <Script
          async
          nonce={nonce}
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9712970521775555"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <script
          nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          suppressHydrationWarning
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-signal-cyan selection:text-black" suppressHydrationWarning>
        <SiteHeader />
        <AiStockTicker nonce={nonce} />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
