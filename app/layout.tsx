import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { SiteNav } from "./components/site-nav";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Watch Manager",
  description:
    "Track movies and series by wishlist, watching, completed, and favorites.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${spaceGrotesk.variable} ${jetBrainsMono.variable} min-h-screen bg-[radial-gradient(circle_at_8%_10%,#ffe5a6_0%,transparent_28%),radial-gradient(circle_at_88%_84%,#abd8ff_0%,transparent_35%),linear-gradient(170deg,#f8f6ef_0%,#f2f8ff_56%,#fff4e8_100%)] font-sans text-slate-900 antialiased`}
      >
        <SiteNav />
        {children}
      </body>
    </html>
  );
}
