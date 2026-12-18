import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "../styles/arche-marketing.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Arche — Your AI Co-Founder for Evidence-Driven Startup Decisions",
    template: "%s | Arche",
  },
  description:
    "Research markets, validate assumptions, discover and qualify B2B customers with source-grounded AI, deterministic scoring, and mandatory founder approval.",
  openGraph: {
    title: "Arche — AI Founder Intelligence & Lead Qualification",
    description:
      "Turn hours of manual prospect research into a founder-approved, evidence-backed shortlist in minutes.",
    type: "website",
    siteName: "Arche",
  },
  twitter: {
    card: "summary_large_image",
    title: "Arche — AI Founder Intelligence & Lead Qualification",
    description:
      "Evidence-driven startup decisions and B2B lead qualification with deterministic Python scoring and human-in-the-loop review.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#1c1c1e]">
        {children}
      </body>
    </html>
  );
}
