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
    default: "Paris Hindu Summit · 2026",
    template: "%s · Paris Hindu Summit",
  },
  description:
    "Global Solidarity Summit for Bangladeshi Hindus, 10–12 December 2026 in Paris, France.",
  keywords: [
    "Paris Hindu Summit",
    "Global Forum on Religious Freedom",
    "Hindu minority rights",
    "Bangladeshi Hindus",
    "religious freedom conference Paris",
    "human rights summit 2026",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Paris Hindu Summit",
    title: "Paris Hindu Summit 2026 · Global Forum on Religious Freedom",
    description:
      "Global Solidarity Summit for Bangladeshi Hindus, 10–12 December 2026 in Paris, France.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Paris Hindu Summit 2026 banner — Global Forum on Religious Freedom and Hindu Rights in Bangladesh, 10–12 December 2026 in Paris",
      },
    ],
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Paris Hindu Summit 2026 · Global Forum on Religious Freedom",
    description:
      "Global Solidarity Summit for Bangladeshi Hindus, 10–12 December 2026 in Paris, France.",
    images: ["/og-image.jpg"],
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
  name: "Paris Hindu Summit 2026",
  alternateName: "Global Forum on Religious Freedom and Hindu Minority Rights",
  description:
    "Global Solidarity Summit for Bangladeshi Hindus, 10–12 December 2026 in Paris, France.",
  startDate: "2026-12-10T08:30:00+01:00",
  endDate: "2026-12-12T18:00:00+01:00",
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  location: {
    "@type": "Place",
    name: "Salle des Princes",
    address: {
      "@type": "PostalAddress",
      streetAddress: "12 Rue de Stalingrad",
      postalCode: "93700",
      addressLocality: "Drancy, Paris",
      addressCountry: "FR",
    },
  },
  organizer: {
    "@type": "Organization",
    name: "Paris Hindu Summit",
    url: "https://parishindusummit.org",
  },
  image: ["https://parishindusummit.org/og-image.jpg"],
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
