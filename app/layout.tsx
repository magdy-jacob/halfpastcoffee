import type { Metadata, Viewport } from "next";
import { Baloo_2, Inter } from "next/font/google";
import { content } from "@/lib/content";
import "./globals.css";

const baloo = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: content.meta.title,
  description: content.meta.description,
};

export const viewport: Viewport = {
  themeColor: "#F8EDDF",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${baloo.variable} ${inter.variable} antialiased`}>
      <body className="min-h-screen bg-cream font-sans text-ink">{children}</body>
    </html>
  );
}
