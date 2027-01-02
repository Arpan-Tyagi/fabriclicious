"use client";

import { Suspense, useActionState, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { authFormAction } from "./actions";

type AuthMode = "signin" | "signup" | "magic" | "reset";

function LoginFormInner() {
  const searchParams = useSearchParams();
  const initialMode = (searchParams.get("mode") as AuthMode) || "signin";
  const redirectTo = searchParams.get("redirect") || "/account";
  const mfaNotice = searchParams.get("mfa") === "required";

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [state, formAction, isPending] = useActionState(authFormAction, null);

  return (
    <div className="w-full max-w-md mx-auto bg-[#EAE6DD] border border-[#CBC4B5] p-8 md:p-10 space-y-6">
      <div className="pb-4 border-b border-[#CBC4B5]">
        <Link href="/" className="inline-flex">
          <BrandLogo
            variant="horizontal"
            showTagline
            imgClassName="h-9 w-9 shrink-0 object-contain"
          />
        </Link>
      </div>
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-widest text-[#59534B]">
          Fabriclicious Client Access
        </p>
        <h1 className="font-serif text-3xl text-[#1C1A18] tracking-tight">
          {mode === "signin" && "Sign in to your account"}
          {mode === "signup" && "Create a maker account"}
          {mode === "magic" && "Passwordless magic link"}
          {mode === "reset" && "Reset your password"}
        </h1>
        <p className="text-xs text-[#544E46] leading-relaxed">
          Track continuous bolt cuts, download CGST Rule 46 / Export LUT
          invoices, and redeem your 100% Swatch Wallet credits.
        </p>
      </div>

      {mfaNotice && (
        <div
          role="alert"
          className="p-3 bg-[#7C5221]/10 border border-[#7C5221] text-xs text-[#7C5221]"
        >
          Administrator routes require a verified session with MFA Assurance
          Level (AAL2).
        </div>
      )}

      {/* Accessible Mode Tabs */}
      <div
        role="tablist"
        aria-label="Authentication method"
        className="grid grid-cols-3 gap-1 bg-[#DDD8CD] p-1 border border-[#CBC4B5]"
      >
        {(
          [
            ["signin", "Sign In"],
            ["signup", "Create Account"],
            ["magic", "Magic Link"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            onClick={() => setMode(key)}
            className={`min-h-[40px] px-2 text-xs font-mono transition-colors ${
              mode === key
                ? "bg-[#5C4D3E] text-[#E6E2D8]"
                : "text-[#1C1A18] hover:bg-[#EAE6DD]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="mode" value={mode} />
        <input type="hidden" name="redirectTo" value={redirectTo} />

        {mode === "signup" && (
          <>
            <div>
              <label
                htmlFor="auth-fullname"
                className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
              >
                Full Name *
              </label>
              <input
                id="auth-fullname"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                placeholder="Kavya Menon"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
              />
            </div>

            <div>
              <label
                htmlFor="auth-phone"
                className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
              >
                WhatsApp / Mobile (Optional)
              </label>
              <input
                id="auth-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+91 98185 55220"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
              />
            </div>
          </>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
          >
            Email Address *
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="maker@studio.com"
            className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
          />
        </div>

        {(mode === "signin" || mode === "signup") && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="auth-password"
                className="block text-xs font-mono uppercase tracking-wider text-[#544E46]"
              >
                Password *
              </label>
              {mode === "signin" && (
                <button
                  type="button"
                  onClick={() => setMode("reset")}
                  className="text-xs font-mono underline text-[#544E46] hover:text-[#1C1A18]"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              required
              minLength={mode === "signup" ? 8 : 6}
              placeholder="Minimum 8 characters"
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
            />
          </div>
        )}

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
            className="p-3 bg-[#D9D2C4] border border-[#4A5240] text-xs text-[#4A5240]"
          >
            {state.success}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full min-h-[46px] px-6 py-3 bg-[#5C4D3E] text-[#E6E2D8] font-mono text-xs uppercase tracking-widest hover:bg-[#1C1A18] disabled:opacity-50 transition-colors"
        >
          {isPending
            ? "Processing..."
            : mode === "signin"
              ? "Sign In"
              : mode === "signup"
                ? "Create Maker Account"
                : mode === "magic"
                  ? "Send One-Time Magic Link"
                  : "Send Password Reset Link"}
        </button>
      </form>

      <div className="pt-4 border-t border-[#CBC4B5] flex items-center justify-between text-xs text-[#544E46]">
        <span>Checking out right now?</span>
        <Link href="/checkout" className="font-mono underline text-[#5C4D3E]">
          Guest Checkout Available &rarr;
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[78svh] bg-[#E6E2D8] py-14 px-4 sm:px-6 flex items-center">
      <Suspense fallback={<div className="max-w-md mx-auto p-8 text-xs font-mono">Loading sign-in...</div>}>
        <LoginFormInner />
      </Suspense>
    </div>
  );
}
