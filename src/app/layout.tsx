import type { Metadata } from "next";
import Script from "next/script";
import { Playfair_Display, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { PagePreloader } from "@/components/PagePreloader";
import { FloatingChatWrapper } from "@/components/FloatingChatWrapper";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.fabriclicious.com"),
  title: {
    default: "Fabriclicious | Premium Natural Fabrics Online by the Meter",
    template: "%s | Fabriclicious",
  },
  description:
    "Online natural fabric store offering continuous cuts from 0.5 meters. Quality linen, cotton, silk, viscose, and wool direct from heritage textile mills.",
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
    title: "Fabriclicious | Premium Natural Fabrics Online by the Meter",
    description:
      "Online natural fabric store offering continuous cuts from 0.5 meters. Single-dye lot integrity and credited fabric swatches.",
    images: [
      {
        url: "/images/logo-horizontal.svg",
        width: 1200,
        height: 630,
        alt: "Fabriclicious - Premium Natural Fabrics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fabriclicious | Premium Natural Fabrics Online by the Meter",
    description:
      "Online natural fabric store offering continuous cuts from 0.5 meters.",
    images: ["/images/logo-horizontal.svg"],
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
    icon: "/images/logo-rosette.svg",
    shortcut: "/images/logo-rosette.svg",
    apple: "/images/logo-rosette.svg",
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
      logo: "https://www.fabriclicious.com/images/logo-horizontal.svg",
      description:
        "Online retail fabric store of Mithila Enterprises. Buy continuous natural fabric cuts from 0.5m to 19.9m with 15% off on 10m+ orders. For 20m+ fresh fabric rolls and surplus wholesale lots, visit mithilaenterprises.co.in.",
      parentOrganization: {
        "@type": "Organization",
        name: "Mithila Enterprises",
        url: "https://mithilaenterprises.co.in",
        description:
          "Wholesale textile parent company offering fresh fabric rolls (20m+) and surplus fabric lots at wholesale prices.",
      },
      sameAs: [
        "https://instagram.com/fabriclicious",
        "https://www.linkedin.com/company/fabriclicious",
        "https://mithilaenterprises.co.in",
      ],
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
        target: "https://www.fabriclicious.com/fabrics?category={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable} ${jetbrains.variable}`}>
      <head>
        <Script id="gtm-init" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-KGPQG4NZ');
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className="min-h-[100dvh] flex flex-col">
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-KGPQG4NZ"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <PagePreloader />
        <SmoothScrollProvider>
          {children}
          <FloatingChatWrapper />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
