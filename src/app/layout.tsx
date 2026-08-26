import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Khan Refrigeration | AC, Microwave, Geyser Repair & Pest Control",
  description:
    "Khan Refrigeration - Trusted home service experts for AC repair & gas charging, microwave repair, geyser service and pest control. Book a technician on WhatsApp today.",
  keywords: [
    "Khan Refrigeration",
    "AC repair",
    "AC gas charging",
    "microwave repair",
    "geyser service",
    "pest control",
    "technician booking",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#071a2f",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="bg-[#04101f] font-sans text-slate-900 antialiased">{children}</body>
    </html>
  );
}
