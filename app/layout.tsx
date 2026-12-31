import type { Metadata } from "next"
import { Bodoni_Moda, Geist_Mono, Inter } from "next/font/google"

import "./globals.css"
import "./assembly-theme.css"
import { AnimatedToastProvider } from "@/components/motion/animated-toast-provider"
import { RouteChrome } from "@/components/site/route-chrome"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

const bodyFont = Inter({ subsets: ["latin"], variable: "--font-body-family" })
const displayFont = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-display-family",
})
const utilityFont = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-utility-family",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://parishindusummit.org"),
  title: {
    default: "Paris Hindu Summit · 2027",
    template: "%s · Paris Hindu Summit",
  },
  description:
    "Preparations are under way for the Paris Hindu Summit 2027. The new date and venue will be announced here.",
  keywords: [
    "Paris Hindu Summit",
    "Global Forum on Religious Freedom",
    "Hindu minority rights",
    "Bangladeshi Hindus",
    "religious freedom conference Paris",
    "human rights summit 2027",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Paris Hindu Summit",
    title: "Paris Hindu Summit 2027 · Global Forum on Religious Freedom",
    description:
      "Preparations are under way for the Paris Hindu Summit 2027. The new date and venue will be announced here.",
    images: [
      {
        url: "/images/paris-night.png",
        width: 1672,
        height: 941,
        alt: "Paris at night",
      },
    ],
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Paris Hindu Summit 2027 · Global Forum on Religious Freedom",
    description:
      "Preparations are under way for the Paris Hindu Summit 2027. The new date and venue will be announced here.",
    images: ["/images/paris-night.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
}

const eventJsonLd = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: "Paris Hindu Summit 2027",
  alternateName: "Global Forum on Religious Freedom and Hindu Minority Rights",
  description:
    "Preparations are under way for the Paris Hindu Summit 2027. The new date and venue will be announced here.",
  organizer: {
    "@type": "Organization",
    name: "Paris Hindu Summit",
    url: "https://parishindusummit.org",
  },
  image: ["https://parishindusummit.org/images/paris-night.png"],
  url: "https://parishindusummit.org",
  inLanguage: ["en", "fr", "bn"],
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        bodyFont.variable,
        displayFont.variable,
        utilityFont.variable
      )}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
        />
        <ThemeProvider>
          <TooltipProvider>
            <RouteChrome>{children}</RouteChrome>
            <AnimatedToastProvider />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
