"use client";

import { ReactNode, useActionState, useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ShoppingBag, Search, Menu, X, ArrowRight, User } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { useCartStore } from "@/store/cartStore";
import { usePreferencesStore } from "@/store/preferencesStore";
import { useScrollLock } from "@/components/providers/SmoothScrollProvider";
import { BrandLogo } from "@/components/BrandLogo";
import { subscribeNewsletterAction } from "./newsletterActions";

const CartDrawer = dynamic(
  () => import("@/components/CartDrawer").then((mod) => mod.CartDrawer),
  { ssr: false }
);

function SegmentedPreferences({ compact = false }: { compact?: boolean }) {
  const currency = usePreferencesStore((s) => s.currency);
  const lengthUnit = usePreferencesStore((s) => s.lengthUnit);
  const setCurrency = usePreferencesStore((s) => s.setCurrency);
  const setLengthUnit = usePreferencesStore((s) => s.setLengthUnit);

  const btnBase = compact
    ? "px-2 py-1 text-[11px] font-mono tabular-nums rounded transition-colors duration-150 min-h-[32px]"
    : "px-2.5 py-0.5 text-[11px] font-mono tabular-nums rounded transition-colors duration-150 min-h-[26px]";

  return (
    <div className="flex items-center gap-2">
      <div
        role="group"
        aria-label="Display currency"
        className="inline-flex items-center rounded border border-[#7A7165]/60 bg-[#282522] p-0.5"
      >
        <button
          type="button"
          aria-pressed={currency === "INR"}
          onClick={() => setCurrency("INR")}
          className={`${btnBase} ${
            currency === "INR"
              ? "bg-[#EAE6DD] text-[#1C1A18] font-medium"
              : "text-[#CBC4B5] hover:text-[#E6E2D8]"
          }`}
        >
          ₹ INR
        </button>
        <button
          type="button"
          aria-pressed={currency === "USD"}
          onClick={() => setCurrency("USD")}
          className={`${btnBase} ${
            currency === "USD"
              ? "bg-[#EAE6DD] text-[#1C1A18] font-medium"
              : "text-[#CBC4B5] hover:text-[#E6E2D8]"
          }`}
        >
          $ USD
        </button>
      </div>

      <div
        role="group"
        aria-label="Length measurement unit"
        className="inline-flex items-center rounded border border-[#7A7165]/60 bg-[#282522] p-0.5"
      >
        <button
          type="button"
          aria-pressed={lengthUnit === "m"}
          onClick={() => setLengthUnit("m")}
          className={`${btnBase} ${
            lengthUnit === "m"
              ? "bg-[#EAE6DD] text-[#1C1A18] font-medium"
              : "text-[#CBC4B5] hover:text-[#E6E2D8]"
          }`}
        >
          m
        </button>
        <button
          type="button"
          aria-pressed={lengthUnit === "yd"}
          onClick={() => setLengthUnit("yd")}
          className={`${btnBase} ${
            lengthUnit === "yd"
              ? "bg-[#EAE6DD] text-[#1C1A18] font-medium"
              : "text-[#CBC4B5] hover:text-[#E6E2D8]"
          }`}
        >
          yd
        </button>
      </div>
    </div>
  );
}

export default function StorefrontLayout({ children }: { children: ReactNode }) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [newsletterState, newsletterAction, isNewsletterPending] =
    useActionState(subscribeNewsletterAction, null);

  const isCartOpen = useCartStore((state) => state.isOpen);
  const closeCart = useCartStore((state) => state.closeCart);
  const openCart = useCartStore((state) => state.openCart);
  const itemsCount = useCartStore((state) => state.items.length);
  const shouldReduceMotion = useReducedMotion();

  useScrollLock(isMobileNavOpen);

  useEffect(() => {
    if (!isSearchOpen) return;
    const input = document.getElementById("header-q-input");
    input?.focus();
  }, [isSearchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileNavOpen(false);
        setIsSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex flex-col min-h-[100dvh] bg-canvas text-umber">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-pine focus:text-[#EAE6DD] focus:font-mono focus:text-xs"
      >
        Skip to main content
      </a>
      {/* Fixed Atelier Header Stack */}
      <div className="fixed top-0 left-0 right-0 z-50">
        {/* Single-Row Static Utility Bar (Replaces Duplicated Marquee) */}
        <div className="w-full bg-[#1C1A18] text-[#E6E2D8] border-b border-[#282522]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 min-h-[38px] py-1 flex items-center justify-between gap-4">
            <p className="font-mono text-[11px] tracking-[0.06em] text-[#E6E2D8] truncate">
              Single-bolt cuts 0.5m–19.9m
              <span className="mx-2 text-[#7A7165]">•</span>
              <span className="text-[#C8BCA9] font-medium">
                Auto 15% off 10m+
              </span>
              <span className="hidden md:inline">
                <span className="mx-2 text-[#7A7165]">•</span>
                Swatches 100% credited on 2m+
                <span className="mx-2 text-[#7A7165]">•</span>
                20m+ Rolls:{" "}
                <a
                  href="https://mithilaenterprises.co.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-[#E6E2D8]"
                >
                  Mithila Enterprises ↗
                </a>
              </span>
            </p>
            <div className="hidden sm:block shrink-0">
              <SegmentedPreferences />
            </div>
          </div>
        </div>

        {/* Soft Chalk Primary Header */}
        <header className="bg-[#EAE6DD]/95 backdrop-blur-md border-b border-[#CBC4B5] text-[#1C1A18]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 h-16 md:h-[72px] flex items-center justify-between gap-4">
            <Link
              href="/"
              onClick={() => setIsMobileNavOpen(false)}
              className="shrink-0 py-1"
              aria-label="Fabriclicious Home"
            >
              <BrandLogo
                variant="horizontal"
                className="hidden sm:inline-flex"
                imgClassName="h-9 w-9 md:h-10 md:w-10 shrink-0 object-contain transition-transform duration-200 ease-atelier-out group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
              />
              <BrandLogo
                variant="horizontal"
                className="sm:hidden"
                imgClassName="h-8 w-8 shrink-0 object-contain"
              />
            </Link>

            {/* Primary Desktop Navigation */}
            <nav
              aria-label="Primary navigation"
              className="hidden xl:flex items-center gap-6 font-mono text-xs uppercase tracking-[0.12em] text-[#1C1A18]"
            >
              <Link
                href="/fabrics"
                className="py-2 hover:text-pine transition-colors duration-150"
              >
                Fabrics
              </Link>
              <Link
                href="/swatches"
                className="py-2 hover:text-pine transition-colors duration-150"
              >
                Swatches
              </Link>
              <Link
                href="/remnants"
                className="py-2 hover:text-pine transition-colors duration-150"
              >
                Remnants
              </Link>
              <Link
                href="/journal"
                className="py-2 hover:text-pine transition-colors duration-150"
              >
                Journal
              </Link>
              <Link
                href="/about"
                className="py-2 hover:text-pine transition-colors duration-150"
              >
                Our Studio
              </Link>
              <Link
                href="/contact"
                className="py-2 hover:text-pine transition-colors duration-150"
              >
                Contact
              </Link>
              <a
                href="https://mithilaenterprises.co.in"
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 text-pine font-medium hover:text-pineHover transition-colors duration-150"
              >
                Wholesale (20m+) ↗
              </a>
            </nav>

            {/* Right Utility Controls (>= 44x44px touch targets) */}
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => setIsSearchOpen((prev) => !prev)}
                aria-expanded={isSearchOpen}
                aria-controls="header-catalog-search"
                aria-label="Search fabrics catalog"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full hover:bg-surface transition-colors duration-150"
              >
                <Search size={18} strokeWidth={1.6} />
              </button>

              <Link
                href="/account"
                aria-label="Client account and orders"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full hover:bg-surface transition-colors duration-150"
              >
                <User size={18} strokeWidth={1.6} />
              </Link>

              <button
                type="button"
                onClick={() => openCart()}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full hover:bg-surface transition-colors duration-150 relative"
              >
                <span className="sr-only">Open cutting bag, items: </span>
                <ShoppingBag size={18} strokeWidth={1.6} aria-hidden="true" />
                <span className="absolute top-1.5 right-1 bg-pine text-[#EAE6DD] text-[11px] font-mono tabular-nums min-w-[19px] h-[19px] px-1 rounded-full flex items-center justify-center font-medium">
                  {itemsCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsMobileNavOpen((prev) => !prev)}
                aria-expanded={isMobileNavOpen}
                aria-label="Toggle navigation menu"
                className="xl:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full hover:bg-surface transition-colors duration-150"
              >
                {isMobileNavOpen ? (
                  <X size={20} strokeWidth={1.6} />
                ) : (
                  <Menu size={20} strokeWidth={1.6} />
                )}
              </button>
            </div>
          </div>

          {/* Expandable Header Search Bar */}
          {isSearchOpen && (
            <div
              id="header-catalog-search"
              className="border-t border-[#CBC4B5] bg-[#EAE6DD] px-4 sm:px-6 lg:px-10 py-3"
            >
              <form
                action="/fabrics"
                method="get"
                onSubmit={() => setIsSearchOpen(false)}
                className="max-w-[1400px] mx-auto flex items-center gap-3"
              >
                <label htmlFor="header-q-input" className="sr-only">
                  Search fabrics by fiber, weave, GSM, or color
                </label>
                <input
                  id="header-q-input"
                  name="q"
                  type="search"
                  autoComplete="off"
                  placeholder="Search linen, merino wool, 185 GSM, indigo, twill..."
                  className="luxury-input flex-1 text-sm"
                />
                <button
                  type="submit"
                  className="luxury-button text-xs font-mono uppercase tracking-[0.14em] shrink-0"
                >
                  Search Bolts
                </button>
              </form>
            </div>
          )}
        </header>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, pointerEvents: "none" }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsMobileNavOpen(false)}
              className="fixed inset-0 top-[104px] bg-[#1C1A18]/50 z-40 xl:hidden"
            />

            <motion.div
              data-lenis-prevent
              role="dialog"
              aria-modal="true"
              aria-label="Storefront navigation"
              initial={
                shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0, pointerEvents: "none" }
                  : { opacity: 0, y: -8, pointerEvents: "none" }
              }
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="fixed top-[104px] left-0 right-0 bg-[#EAE6DD] border-b border-[#ACA392] z-50 xl:hidden px-6 py-6 flex flex-col gap-5 max-h-[calc(100dvh-104px)] overflow-y-auto overscroll-contain"
            >
              <form
                action="/fabrics"
                method="get"
                onSubmit={() => setIsMobileNavOpen(false)}
                className="flex items-center gap-2"
              >
                <label htmlFor="mobile-q-input" className="sr-only">
                  Search fabrics
                </label>
                <input
                  id="mobile-q-input"
                  name="q"
                  type="search"
                  placeholder="Search fiber, weave, or GSM..."
                  className="luxury-input flex-1 text-sm"
                />
                <button
                  type="submit"
                  className="luxury-button text-xs font-mono uppercase tracking-wider px-4"
                >
                  Go
                </button>
              </form>

              <div className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-[#1C1A18] text-[#E6E2D8]">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#CBC4B5]">
                  Display &amp; Units
                </span>
                <SegmentedPreferences compact />
              </div>

              <nav
                aria-label="Mobile navigation"
                className="flex flex-col divide-y divide-[#CBC4B5] font-mono text-xs uppercase tracking-[0.16em]"
              >
                {[
                  { href: "/fabrics", label: "Fabrics Catalog" },
                  { href: "/swatches", label: "Daylight Swatch Discovery Box" },
                  { href: "/remnants", label: "End-of-Bolt Remnants" },
                  { href: "/journal", label: "Tailoring Journal" },
                  { href: "/about", label: "Our Studio" },
                  { href: "/contact", label: "Contact Cutting Desk" },
                  { href: "/account", label: "Account & GST Invoices" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileNavOpen(false)}
                    className="min-h-[46px] py-3 flex items-center justify-between text-[#1C1A18] hover:text-pine transition-colors"
                  >
                    <span>{item.label}</span>
                    <ArrowRight size={14} className="text-[#59534B]" />
                  </Link>
                ))}
                <a
                  href="https://mithilaenterprises.co.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsMobileNavOpen(false)}
                  className="min-h-[46px] py-3 flex items-center justify-between text-pine font-semibold"
                >
                  <span>Wholesale 20m+ (Mithila Enterprises) ↗</span>
                  <ArrowRight size={14} className="text-pine" />
                </a>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main
        id="main-content"
        className="flex-1 flex flex-col pt-[104px] md:pt-[112px]"
      >
        {children}
      </main>

      <CartDrawer isOpen={isCartOpen} onClose={() => closeCart()} />

      {/* Deep Loom Charcoal Footer (Zero #000000, Zero Agency Slop, Verified Mithila Credentials) */}
      <footer className="bg-[#1C1A18] text-[#E6E2D8] pt-20 pb-12 px-6 sm:px-10 lg:px-12 border-t border-[#282522]">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 pb-16 border-b border-[#282522]">
            {/* Column 1: Brand & Mithila Corporate Lineage */}
            <div className="lg:col-span-4 space-y-5">
              <Link href="/" className="inline-block">
                <BrandLogo
                  variant="horizontal"
                  theme="dark"
                  showTagline
                  imgClassName="h-11 w-11 sm:h-12 sm:w-12 shrink-0 object-contain transition-transform duration-200 ease-atelier-out group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                />
              </Link>
              <p className="font-sans text-sm text-[#CBC4B5] leading-relaxed max-w-md">
                The online retail fabric cutting studio of{" "}
                <a
                  href="https://mithilaenterprises.co.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E6E2D8] font-medium underline underline-offset-4 decoration-[#7A7165] hover:decoration-[#E6E2D8]"
                >
                  Mithila Enterprises
                </a>{" "}
                (Est. 1984). Continuous single-bolt cuts from 0.5m to 19.9m with
                automatic 15% off at 10m+ and 100% credited swatches.
              </p>
              <div className="p-4 rounded-xl bg-[#282522] border border-[#7A7165]/30 space-y-1.5 font-mono text-xs text-[#CBC4B5] tabular-nums">
                <p className="text-[#E6E2D8] font-medium">
                  Cutting Studio &amp; Dispatch
                </p>
                <p>
                  TA-106, Okhla Estate Marg, Tughlakabad Ext., New Delhi - 110019
                </p>
                <p className="text-[11px] text-[#CBC4B5]/80">
                  Reg. Office: X-3458/7, St-1, Raghubar Pura-2, Gandhi Nagar, Delhi - 110031
                </p>
                <p>GSTIN: 07AGUPM2548P1ZH • Tel: +91 98185 55220</p>
              </div>
            </div>

            {/* Column 2: Shop & Studio */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-8">
              <div className="space-y-3">
                <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#CBC4B5]">
                  Cutting Table
                </h3>
                <ul className="space-y-2.5 font-sans text-sm text-[#CBC4B5]">
                  <li>
                    <Link href="/fabrics" className="hover:text-[#E6E2D8] transition-colors">
                      All Fabrics (0.5m–19.9m)
                    </Link>
                  </li>
                  <li>
                    <Link href="/swatches" className="hover:text-[#E6E2D8] transition-colors">
                      Daylight Swatch Box
                    </Link>
                  </li>
                  <li>
                    <Link href="/remnants" className="hover:text-[#E6E2D8] transition-colors">
                      End-of-Bolt Remnants
                    </Link>
                  </li>
                  <li>
                    <Link href="/journal" className="hover:text-[#E6E2D8] transition-colors">
                      Tailoring Journal
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="hover:text-[#E6E2D8] transition-colors">
                      Our Studio
                    </Link>
                  </li>
                  <li>
                    <a
                      href="https://mithilaenterprises.co.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#C8BCA9] hover:text-[#E6E2D8] transition-colors"
                    >
                      Wholesale 20m+ Rolls ↗
                    </a>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#CBC4B5]">
                  Policies &amp; Support
                </h3>
                <ul className="space-y-2.5 font-sans text-sm text-[#CBC4B5]">
                  <li>
                    <Link href="/contact" className="hover:text-[#E6E2D8] transition-colors">
                      Contact &amp; Concierge
                    </Link>
                  </li>
                  <li>
                    <Link href="/shipping" className="hover:text-[#E6E2D8] transition-colors">
                      Shipping, Export LUT &amp; Duties
                    </Link>
                  </li>
                  <li>
                    <Link href="/returns" className="hover:text-[#E6E2D8] transition-colors">
                      Cut-Boundary Returns Policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy" className="hover:text-[#E6E2D8] transition-colors">
                      DPDP Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="hover:text-[#E6E2D8] transition-colors">
                      Terms of Sale &amp; GST
                    </Link>
                  </li>
                  <li>
                    <Link href="/login" className="hover:text-[#E6E2D8] transition-colors">
                      Client Sign-In
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Column 3: Live Bolt Release Newsletter */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#CBC4B5]">
                Bolt Release Ledger
              </h3>
              <p className="font-sans text-xs text-[#CBC4B5] leading-relaxed">
                Receive direct notices when fresh single-dye-lot rolls and
                discounted end-of-bolt remnants land on our Okhla tables.
              </p>
              <form action={newsletterAction} className="space-y-2.5">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address for bolt release notices
                </label>
                <div className="flex gap-2">
                  <input
                    id="footer-newsletter-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@domain.com"
                    className="flex-1 min-h-[44px] rounded-lg bg-[#282522] border border-[#7A7165] px-3.5 py-2 text-sm text-[#E6E2D8] placeholder:text-[#CBC4B5] focus:border-[#C8BCA9]"
                  />
                  <button
                    type="submit"
                    disabled={isNewsletterPending}
                    aria-label="Join bolt release ledger"
                    className="min-w-[44px] min-h-[44px] px-4 rounded-lg bg-pine text-[#EAE6DD] hover:bg-pineHover transition-colors duration-150 font-mono text-xs uppercase tracking-wider disabled:opacity-60"
                  >
                    {isNewsletterPending ? "..." : "Join"}
                  </button>
                </div>
                {newsletterState?.error && (
                  <p role="alert" className="font-mono text-xs text-[#F2B8B5]">
                    {newsletterState.error}
                  </p>
                )}
                {newsletterState?.success && (
                  <p role="status" className="font-mono text-xs text-[#C8BCA9]">
                    {newsletterState.success}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Footer Bottom Strip */}
          <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 font-mono text-[11px] text-[#CBC4B5]">
            <p>
              &copy; {new Date().getFullYear()} Fabriclicious (Mithila
              Enterprises). All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="https://wa.me/919818555220"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E6E2D8] transition-colors"
              >
                WhatsApp Cutting Desk
              </a>
              <a
                href="mailto:mithlaenterprises11@gmail.com"
                className="hover:text-[#E6E2D8] transition-colors"
              >
                mithlaenterprises11@gmail.com
              </a>
              <a
                href="https://mithilaenterprises.co.in"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E6E2D8] transition-colors"
              >
                mithilaenterprises.co.in ↗
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
