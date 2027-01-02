import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { GoogleTagManager } from "@next/third-parties/google";
import { Newsreader, DM_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { FloatingChatWrapper } from "@/components/FloatingChatWrapper";
import { PagePreloader } from "@/components/PagePreloader";
import { ScrollProgressRule } from "@/components/motion/ScrollReveal";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  style: ["normal", "italic"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.fabriclicious.com"),
  title: {
    default: "Fabriclicious | Continuous Yardage & Natural Fabrics Online",
    template: "%s | Fabriclicious",
  },
  description:
    "Delhi retail fabric cutting studio backed by Mithila Enterprises (Est. 1984). Calibrated GSM, exact fiber disclosure, and unbroken single-bolt cuts from 0.5m to 19.9m.",
  authors: [{ name: "Fabriclicious" }],
  creator: "Fabriclicious",
  publisher: "Mithila Enterprises",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.fabriclicious.com",
    siteName: "Fabriclicious",
    title: "Fabriclicious | Continuous Yardage & Natural Fabrics Online",
    description:
      "Continuous single-bolt fabric cuts from 0.5m to 19.9m, calibrated GSM, usable panna disclosure, and 100% credited daylight swatches.",
    images: [
      {
        url: "/images/og-default.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Fabriclicious — Continuous single-bolt natural fabrics from 0.5m to 19.9m",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fabriclicious | Continuous Yardage & Natural Fabrics Online",
    description:
      "Online retail fabric studio offering continuous single-bolt cuts from 0.5m to 19.9m.",
    images: ["/images/og-default.jpg"],
  },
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
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "32x32" },
      { url: "/images/favicon.svg?v=2", type: "image/svg+xml" },
      { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/icon-512.png?v=2", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico?v=2",
    apple: "/apple-touch-icon.png?v=2",
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.fabriclicious.com/#organization",
      name: "Fabriclicious",
      url: "https://www.fabriclicious.com",
      logo: "https://www.fabriclicious.com/images/logo-horizontal.png?v=2",
      email: "mithlaenterprises11@gmail.com",
      telephone: "+91-9818555220",
      taxID: "07AGUPM2548P1ZH",
      address: {
        "@type": "PostalAddress",
        streetAddress:
          "TA-106, Okhla Estate Marg, Tughlakabad Extension, Alaknanda",
        addressLocality: "New Delhi",
        addressRegion: "Delhi",
        postalCode: "110019",
        addressCountry: "IN",
      },
      description:
        "Delhi retail fabric studio backed by Mithila Enterprises (Est. 1984). Continuous single-bolt cuts from 0.5m to 19.9m with automatic 15% off on 10m+ orders and 100% credited swatches.",
      parentOrganization: {
        "@type": "Organization",
        name: "Mithila Enterprises",
        url: "https://mithilaenterprises.co.in",
        description:
          "Wholesale textile trading house (Est. 1984) supplying 20m+ fresh sealed rolls and export surplus lots.",
      },
      sameAs: ["https://mithilaenterprises.co.in"],
    },
    {
      "@type": "WebSite",
      "@id": "https://www.fabriclicious.com/#website",
      url: "https://www.fabriclicious.com",
      name: "Fabriclicious",
      publisher: {
        "@id": "https://www.fabriclicious.com/#organization",
      },
      potentialAction: {
        "@type": "SearchAction",
        target:
          "https://www.fabriclicious.com/fabrics?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

async function NonceAnalyticsAndSchema() {
  let nonce: string | undefined;
  try {
    const hdrs = await headers();
    nonce = hdrs.get("x-nonce") || undefined;
  } catch {
    nonce = undefined;
  }

  return (
    <>
      <GoogleTagManager gtmId="GTM-KGPQG4NZ" nonce={nonce} />
      <script
        nonce={nonce}
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema),
        }}
      />
    </>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-[100dvh] flex flex-col bg-[#E6E2D8] text-[#1C1A18] antialiased">
        <Suspense fallback={null}>
          <NonceAnalyticsAndSchema />
        </Suspense>
        <SmoothScrollProvider>
          <PagePreloader />
          <ScrollProgressRule />
          {children}
          <FloatingChatWrapper />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
