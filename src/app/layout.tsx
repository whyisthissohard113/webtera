import GoogleAnalytics from "@/components/GoogleAnalytics";
import IubendaScript from "@/components/IubendaScript";
import PersonSchema from "@/components/PersonSchema";
import ResourceHints from "@/components/ResourceHints";
import SmoothScroll from "@/components/SmoothScroll";
import { BackgroundProvider } from "@/context/BackgroundContext";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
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
  metadataBase: new URL("https://webtera.co.za"),
  title: {
    default: "Webtera | Full Stack Development & Software Architecture",
    template: "%s | Webtera",
  },
  description:
    "Webtera is a Full Stack Engineer and Software Architect with 15+ years of experience in crafting efficient, scalable digital solutions.",
  alternates: {
    canonical: "https://webtera.co.za",
  },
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
  authors: [{ name: "Damian Naidoo", url: "https://webtera.co.za" }],
  creator: "Damian Naidoo",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://webtera.co.za",
    title: "Webtera | Full Stack Development",
    description:
      "Turning complex problems into elegant, user-centric digital experiences. Experts in Websites, Backend, DevOps, and Web3.",
    siteName: "Webtera",
    images: [
      {
        url: "/og-image.jpg", // We need to generate or add this
        width: 1200,
        height: 630,
        alt: "Webtera - Full Stack Development",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Damian Naidoo | Full Stack Development",
    description: "Crafting efficient, scalable solutions in software & web.",
    creator: "@webtera", // Update with real handle if available
    images: ["/og-image.jpg"],
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  manifest: "/site.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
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
          <IubendaScript />
          <GoogleAnalytics />
          <SmoothScroll>
            {children}
            <SpeedInsights />
            <Analytics />
          </SmoothScroll>
        </BackgroundProvider>
      </body>
    </html>
  );
}
