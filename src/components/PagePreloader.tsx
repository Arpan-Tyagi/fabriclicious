"use client";

import { useEffect, useState } from "react";

const SESSION_KEY = "fl_preloader_seen_v1";

/**
 * Refined first-visit-per-session loom reveal preloader.
 * - Never renders on SSR (zero LCP / crawler blocking).
 * - Skipped immediately on repeat navigations and prefers-reduced-motion.
 * - GPU-only transform & opacity transitions (< 1.1s total, failsafe unmount).
 */
export function PagePreloader() {
  const [phase, setPhase] = useState<"hidden" | "enter" | "exit">("hidden");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") return;
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }

    setPhase("enter");

    const exitTimer = window.setTimeout(() => {
      setPhase("exit");
    }, 680);

    const unmountTimer = window.setTimeout(() => {
      setPhase("hidden");
    }, 1020);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(unmountTimer);
    };
  }, []);

  if (phase === "hidden") return null;

  const isExiting = phase === "exit";

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[180] bg-[#E6E2D8] flex flex-col items-center justify-center px-6 transition-[opacity,transform,visibility] duration-[280ms] ease-atelier-out ${
        isExiting
          ? "opacity-0 -translate-y-2.5 pointer-events-none invisible"
          : "opacity-100 translate-y-0"
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        <img
          src="/images/logo-rosette.svg?v=2"
          alt=""
          width={64}
          height={64}
          className="w-16 h-16 object-contain preloader-emblem"
        />
        <div className="text-center space-y-1.5 preloader-wordmark">
          <p className="font-serif text-3xl sm:text-4xl tracking-[-0.02em] text-[#1C1A18] leading-none">
            Fabriclicious
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#59534B]">
            Natural Fabrics · Est. 1984
          </p>
        </div>
        <div className="w-40 h-[1.5px] bg-[#CBC4B5] overflow-hidden mt-1">
          <div className="w-full h-full bg-[#5C4D3E] origin-left preloader-thread" />
        </div>
      </div>
    </div>
  );
}
