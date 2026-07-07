import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Entrepreneurs Woods — Where Startup Stories Take Root",
    template: "%s · Entrepreneurs Woods",
  },
  description:
    "Independent coverage of India's founders, funding rounds, and the forces shaping the startup ecosystem. News, analysis and curated stories from the world of entrepreneurship.",
  keywords: ["startups", "funding", "entrepreneurship", "India", "venture capital", "startup news"],
  openGraph: {
    siteName: "Entrepreneurs Woods",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
