import type { Metadata } from "next";
import "./globals.css";
import { DemoBanner } from "@/components/layout/DemoBanner";

export const metadata: Metadata = {
  title: "ReServe — Surplus Food Rescue & Redistribution Platform",
  description:
    "Intelligent surplus food redistribution platform connecting restaurants, hotels, wedding halls, and corporate cafeterias with verified shelters, orphanages, and underserved communities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen flex flex-col bg-bg-subtle text-ink-primary antialiased selection:bg-lime-accent selection:text-forest-950">
        <DemoBanner />
        <div className="flex-1 flex flex-col">{children}</div>
      </body>
    </html>
  );
}
