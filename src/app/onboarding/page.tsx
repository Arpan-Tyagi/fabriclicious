"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import PhoneInput from "react-phone-number-input/input";
import { BrandLogo } from "@/components/BrandLogo";
import { completeOnboarding } from "./actions";

export default function OnboardingPage() {
  const [state, formAction, isPending] = useActionState(
    completeOnboarding,
    null
  );
  const [phone, setPhone] = useState<string>();

  return (
    <main className="flex-1 flex min-h-[100dvh] items-center justify-center p-6 bg-canvas text-umber">
      <div className="w-full max-w-lg rounded-2xl bg-chalk border border-hemp p-8 sm:p-10 space-y-8">
        <div className="pb-4 border-b border-hemp">
          <Link href="/" className="inline-flex">
            <BrandLogo
              variant="horizontal"
              showTagline
              imgClassName="h-9 w-9 shrink-0 object-contain"
            />
          </Link>
        </div>
        <div className="space-y-3">
          <span className="font-mono text-eyebrow uppercase tracking-[0.2em] text-pine block">
            Client Profile • Okhla Cutting Ledger
          </span>
          <h1 className="font-serif text-4xl tracking-tight text-umber">
            Complete Your Dispatch Profile
          </h1>
          <p className="font-sans text-sm text-bark leading-relaxed">
            Provide your name and WhatsApp contact number to receive live
            single-bolt cut confirmations and courier tracking updates.
          </p>
        </div>

        <form action={formAction} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="firstName"
                className="block font-mono text-xs uppercase tracking-wider text-bark"
              >
                First Name
              </label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                autoComplete="given-name"
                required
                className="luxury-input"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="lastName"
                className="block font-mono text-xs uppercase tracking-wider text-bark"
              >
                Last Name
              </label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                autoComplete="family-name"
                required
                className="luxury-input"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="phone"
              className="block font-mono text-xs uppercase tracking-wider text-bark"
            >
              WhatsApp Mobile Number
            </label>
            <input
              type="hidden"
              name="phone_formatted"
              value={phone || ""}
            />
            <PhoneInput
              id="phone"
              country="IN"
              value={phone}
              onChange={setPhone}
              required
              className="luxury-input font-mono tabular-nums"
              placeholder="+91 98185 55220"
            />
          </div>

          {state?.error && (
            <p role="alert" className="text-[#8C332B] text-sm font-medium">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="luxury-button w-full font-mono text-xs uppercase tracking-[0.16em] disabled:opacity-50"
          >
            {isPending ? "Saving Profile..." : "Continue to Fabrics"}
          </button>
        </form>
      </div>
    </main>
  );
}
