"use client";

import { useActionState } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { submitContactInquiryAction } from "./actions";

export default function ContactPage() {
  const [state, formAction, isPending] = useActionState(
    submitContactInquiryAction,
    null
  );

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1F1D1A] py-12 md:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1200px] mx-auto space-y-12">
        <header className="max-w-3xl space-y-3 border-b border-[#DFDAD0] pb-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[#69645B]">
            Delhi Cutting Studio • Backed by Mithila Enterprises (Est. 1984)
          </p>
          <h1 className="font-serif text-4xl md:text-5xl tracking-tight leading-[1.1]">
            Speak directly with our Okhla cutting table.
          </h1>
          <p className="text-base text-[#524E47] leading-relaxed">
            Request a live 15-second natural-daylight drape video of any active
            bolt on WhatsApp, verify dye-lot matching across pattern yards, or
            connect with our team for order and export invoice assistance.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Verified Corporate & Warehouse Details */}
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-[#FCFAF6] border border-[#DFDAD0] p-6 space-y-5">
              <div className="space-y-2">
                <p className="font-mono text-xs uppercase tracking-wider text-[#2C5A43] font-semibold">
                  Fastest Pre-Cut Check
                </p>
                <h2 className="font-serif text-2xl">
                  Live Daylight Bolt Video on WhatsApp
                </h2>
                <p className="text-xs text-[#524E47] leading-relaxed">
                  Mon – Sat, 10:30 AM – 7:00 PM IST. Message us the fabric name
                  and we will hold the bolt by our daylight window so you can
                  see true drape and shade before cutting.
                </p>
                <a
                  href="https://wa.me/919818555220?text=Hello%20Fabriclicious%20Okhla%20Cutting%20Studio%20%E2%80%94%20I%20would%20like%20a%20live%20daylight%20video%20check%20on%20a%20fabric%20bolt."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 min-h-[46px] px-5 py-3 bg-[#2D4239] text-[#F7F5F0] font-mono text-xs uppercase tracking-wider hover:bg-[#21322B] transition-colors inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp +91 98185 55220
                </a>
              </div>

              <div className="border-t border-[#DFDAD0] pt-4 space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#2D4239] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-mono uppercase text-[10px] text-[#69645B]">
                      Cutting Desk Telephone
                    </p>
                    <a
                      href="tel:+919818555220"
                      className="font-mono text-sm text-[#1F1D1A] hover:underline"
                    >
                      +91 98185 55220
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#2D4239] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-mono uppercase text-[10px] text-[#69645B]">
                      Direct Studio Email
                    </p>
                    <a
                      href="mailto:mithlaenterprises11@gmail.com"
                      className="font-mono text-sm text-[#1F1D1A] hover:underline"
                    >
                      mithlaenterprises11@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#2D4239] shrink-0 mt-0.5" />
                  <div className="space-y-2 text-[#524E47] leading-relaxed">
                    <p>
                      <strong className="text-[#1F1D1A]">
                        Cutting Studio &amp; Dispatch Warehouse:
                      </strong>{" "}
                      TA-106, Okhla Estate Marg, Tughlakabad Extension,
                      Alaknanda, New Delhi - 110019
                    </p>
                    <p>
                      <strong className="text-[#1F1D1A]">
                        Registered Corporate Office:
                      </strong>{" "}
                      X-3458/7, Street-1, Raghubar Pura-2, Gandhi Nagar, Delhi -
                      110031
                    </p>
                    <p className="font-mono text-[#1F1D1A]">
                      GSTIN: 07AGUPM2548P1ZH (Mithila Enterprises)
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-[#EFECE4] border border-[#DFDAD0] p-5 text-xs space-y-1.5">
              <p className="font-mono uppercase tracking-wider text-[#1F1D1A] font-semibold">
                Buying 20 Meters or More (Wholesale Rolls &amp; Surplus)?
              </p>
              <p className="text-[#524E47] leading-relaxed">
                Fabriclicious handles retail cuts from 0.5m to 19.9m. For 20m+
                sealed factory bolts, 100m+ custom dyeing, and wholesale surplus
                stock lots, connect with our parent trade portal at{" "}
                <a
                  href="https://mithilaenterprises.co.in/contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium text-[#1F1D1A]"
                >
                  mithilaenterprises.co.in
                </a>
                .
              </p>
            </section>
          </div>

          {/* Server-Validated Inquiry Form */}
          <section className="lg:col-span-7 bg-[#FCFAF6] border border-[#DFDAD0] p-6 md:p-8 space-y-5">
            <h2 className="font-serif text-2xl border-b border-[#DFDAD0] pb-3">
              Send a Cutting-Table Inquiry
            </h2>

            <form action={formAction} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-first"
                    className="block font-mono text-xs uppercase tracking-wider text-[#524E47] mb-1.5"
                  >
                    First Name *
                  </label>
                  <input
                    id="contact-first"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#8B8478] text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-last"
                    className="block font-mono text-xs uppercase tracking-wider text-[#524E47] mb-1.5"
                  >
                    Last Name *
                  </label>
                  <input
                    id="contact-last"
                    name="lastName"
                    type="text"
                    autoComplete="family-name"
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#8B8478] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-xs uppercase tracking-wider text-[#524E47] mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#8B8478] text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-location"
                    className="block font-mono text-xs uppercase tracking-wider text-[#524E47] mb-1.5"
                  >
                    City / Country
                  </label>
                  <input
                    id="contact-location"
                    name="location"
                    type="text"
                    placeholder="Mumbai / London / New York"
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#8B8478] text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-xs uppercase tracking-wider text-[#524E47] mb-1.5"
                >
                  Garment Project, SKU, or Order Reference *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  placeholder="Share the garment you are sewing, target GSM/drape, or order number..."
                  className="w-full p-3.5 bg-white border border-[#8B8478] text-sm"
                />
              </div>

              {state?.error && (
                <p
                  role="alert"
                  className="p-3 bg-[#8C332B]/10 border border-[#8C332B] text-xs text-[#8C332B]"
                >
                  {state.error}
                </p>
              )}

              {state?.success && (
                <p
                  role="status"
                  className="p-3 bg-[#E5ECE8] border border-[#2C5A43] text-xs text-[#2C5A43]"
                >
                  {state.success}
                </p>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="min-h-[48px] px-6 py-3 bg-[#2D4239] text-[#F7F5F0] font-mono text-xs uppercase tracking-widest hover:bg-[#21322B] disabled:opacity-50 transition-colors"
              >
                {isPending ? "Sending..." : "Submit Inquiry"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
