import type { Metadata } from "next";
import { Cormorant_Garamond, Space_Grotesk } from "next/font/google";

import { SiteHeader } from "@/components/layout/site-header";
import { LiveNotificationCenter } from "@/components/shared/live-notification-center";
import { env } from "@/lib/env";

import "./globals.css";

const sans = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
});

const display = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: "LUMECART | Motion-first ecommerce",
    template: "%s | LUMECART",
  },
  description:
    "Next.js 14 storefront with a TikTok-style product feed, Shopify checkout, Supabase auth, wishlist, and protected order dashboard.",
  openGraph: {
    title: "LUMECART",
    description:
      "Motion-first ecommerce with Shopify Storefront API and Supabase-powered member flows.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LUMECART",
    description:
      "Motion-first ecommerce with Shopify Storefront API and Supabase-powered member flows.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${display.variable} bg-canvas text-foreground`}>
        <SiteHeader />
        <div className="min-h-screen pt-24">{children}</div>
        <LiveNotificationCenter />
      </body>
    </html>
  );
}
