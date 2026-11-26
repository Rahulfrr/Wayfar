import type { Metadata } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import { PageTransitionFrame } from "@/components/ui/PageTransitionFrame";
import "./globals.css";

const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-dm-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "WAYFAR — Shared Trip Countdowns & Digital Scrapbooks",
    template: "%s · WAYFAR",
  },
  description:
    "A quiet editorial space for shared trip countdowns, collaborative bucket lists, and lasting travel memories.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSerifDisplay.variable} ${dmSans.variable}`}
    >
      <body className="min-h-screen bg-[#F4F0E7] font-sans text-[#142B35] antialiased">
        <PageTransitionFrame>{children}</PageTransitionFrame>
      </body>
    </html>
  );
}