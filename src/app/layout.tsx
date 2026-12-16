import PersonSchema from "@/components/PersonSchema";
import ResourceHints from "@/components/ResourceHints";
import SmoothScroll from "@/components/SmoothScroll";
import { BackgroundProvider } from "@/context/BackgroundContext";
import site from "@/lib/site.json";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  fallback: ["system-ui", "arial"],
  adjustFontFallback: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  fallback: ["monospace"],
  adjustFontFallback: true,
});

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: "%s | Webtera",
  },
  description: site.description,
  keywords: [
    "Full Stack Development",
    "Software Engineering",
    "Web Development",
    "React",
    "Next.js",
    "Node.js",
    "DevOps",
    "Web3",
    "Web Design",
    "Freelance Developer South Africa",
  ],
  authors: [{ name: "Damian Naidoo", url: site.url }],
  creator: "Damian Naidoo",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <ResourceHints />
        <PersonSchema />
      </head>
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground overflow-x-hidden w-full`}
      >
        <BackgroundProvider>
          <SmoothScroll>
            {children}
          </SmoothScroll>
        </BackgroundProvider>
      </body>
    </html>
  );
}
