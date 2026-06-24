import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VentureLens AI — Startup Intelligence Platform",
  description:
    "AI-powered startup evaluation platform that generates competitor analysis, SWOT reports, market opportunity assessments, investor memos, and pitch decks using multi-agent AI.",
  keywords: ["startup analysis", "AI", "investor report", "market research", "SWOT", "pitch deck"],
  openGraph: {
    title: "VentureLens AI",
    description: "Multi-agent startup intelligence platform",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="mesh-bg" />
        {children}
      </body>
    </html>
  );
}
