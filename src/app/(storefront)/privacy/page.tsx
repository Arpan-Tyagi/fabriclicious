import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy & India DPDP Act Compliance",
  description:
    "Data protection, customer account privacy, Razorpay payment security, and India DPDP Act 2023 rights for Fabriclicious.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#E6E2D8] text-[#1C1A18] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="space-y-3 border-b border-[#CBC4B5] pb-6">
          <p className="font-mono text-xs uppercase tracking-widest text-[#59534B]">
            Data Protection &amp; DPDP Act 2023
          </p>
          <h1 className="font-serif text-4xl tracking-tight">Privacy Policy</h1>
          <p className="text-sm text-[#544E46] leading-relaxed">
            Fabriclicious (a retail trade division of Mithila Enterprises,
            GSTIN 07AGUPM2548P1ZH, New Delhi) collects only the personal data
            necessary to fulfill your continuous fabric orders, issue statutory
            CGST Rule 46 / Export LUT invoices, and maintain your Swatch Credit
            Wallet.
          </p>
        </header>

        <section className="bg-[#EAE6DD] border border-[#CBC4B5] p-6 space-y-4 text-sm text-[#544E46] leading-relaxed">
          <h2 className="font-serif text-xl text-[#1C1A18]">
            1. Information We Process
          </h2>
          <p>
            We process your name, delivery address, email, phone/WhatsApp
            number, and optional buyer GSTIN/VAT ID strictly for order
            reservation, courier AWB generation (Shiprocket / DHL Express), and
            statutory tax compliance. Card, UPI, and netbanking credentials are
            processed directly by PCI-DSS compliant Razorpay and never touch our
            servers.
          </p>

          <h2 className="font-serif text-xl text-[#1C1A18] pt-2">
            2. Telemetry Scrubbing &amp; AI Privacy
          </h2>
          <p>
            Error monitoring strips email addresses, phone numbers, street
            addresses, GSTINs, and raw WhatsApp messages prior to transmission.
            Our online fabric advisor restricts order status lookups strictly to
            signed-in sessions or verified WhatsApp numbers.
          </p>

          <h2 className="font-serif text-xl text-[#1C1A18] pt-2">
            3. Your Data Rights &amp; Grievance Officer
          </h2>
          <p>
            Under India&apos;s Digital Personal Data Protection (DPDP) Act 2023,
            you may request access, correction, or erasure of non-statutory
            profile data (note: GST tax invoices must be retained for 72 months
            under CGST Section 36). Contact our Data Protection Desk at{" "}
            <a
              href="mailto:mithlaenterprises11@gmail.com"
              className="underline text-[#1C1A18]"
            >
              mithlaenterprises11@gmail.com
            </a>{" "}
            or +91 98185 55220 (X-3458/7, Gandhi Nagar, Delhi - 110031).
          </p>
        </section>
      </div>
    </div>
  );
}
