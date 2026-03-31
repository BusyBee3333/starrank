import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0d1117",
};

export const metadata: Metadata = {
  title: "StarRank — How does your GitHub repo rank?",
  description:
    "Discover where your GitHub repository ranks among 125 million repos. Get your star percentile, tier, and shareable rank card.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || "https://starrank.dev"
  ),
  openGraph: {
    title: "StarRank — How does your GitHub repo rank?",
    description:
      "Discover where your GitHub repository ranks among 125 million repos.",
    type: "website",
    siteName: "StarRank",
  },
  twitter: {
    card: "summary_large_image",
    title: "StarRank — How does your GitHub repo rank?",
    description:
      "Discover where your GitHub repository ranks among 125 million repos.",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
