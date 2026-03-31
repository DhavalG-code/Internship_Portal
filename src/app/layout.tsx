import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Elite Intern — Top-Tier Internship Aggregator",
  description: "Curated, elite internship opportunities in Tech, AI/ML, Quant Finance, Product, Consulting, and Founder's Office. Built for BITS Pilani students.",
  keywords: ["internships", "BITS Pilani", "tech jobs", "AI ML", "quant finance", "product management", "consulting"],
  authors: [{ name: "Elite Intern" }],
  openGraph: {
    title: "Elite Intern — Top-Tier Internship Aggregator",
    description: "Elite opportunities. Zero noise.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body style={{ fontFamily: 'var(--font-sans)' }}>{children}</body>
    </html>
  );
}
