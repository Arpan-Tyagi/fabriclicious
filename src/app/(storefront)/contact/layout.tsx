import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Okhla Cutting Studio",
  description:
    "Reach the Fabriclicious Okhla cutting table (New Delhi) for live 15-second daylight bolt videos on WhatsApp, dye-lot checks, and order support.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Okhla Cutting Studio | Fabriclicious",
    description:
      "Reach our New Delhi cutting desk for live daylight bolt videos, dye-lot verification, and order support.",
    url: "https://www.fabriclicious.com/contact",
    images: [
      {
        url: "/images/og-default.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Fabriclicious — Okhla Cutting Studio, New Delhi",
      },
    ],
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
