"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

let activeScrollLockCount = 0;
let savedHtmlOverflow = "";

interface ViewportMotionContextValue {
  lenis: Lenis | null;
  prefersReducedMotion: boolean;
}

const ViewportMotionContext = createContext<ViewportMotionContextValue>({
  lenis: null,
  prefersReducedMotion: false,
});

export function useViewportMotion() {
  return useContext(ViewportMotionContext);
}

/**
 * Ref-counted background scroll & Lenis momentum lock for modals, cart drawers,
 * weave lightboxes, and mobile sheets. Overlapping dialogs never unlock early.
 */
export function useScrollLock(locked: boolean) {
  const { lenis } = useViewportMotion();

  useEffect(() => {
    if (typeof document === "undefined" || !locked) return;

    const htmlEl = document.documentElement;
    if (activeScrollLockCount === 0) {
      savedHtmlOverflow = htmlEl.style.overflow;
      htmlEl.style.overflow = "hidden";
      lenis?.stop();
    }
    activeScrollLockCount += 1;

    return () => {
      activeScrollLockCount = Math.max(0, activeScrollLockCount - 1);
      if (activeScrollLockCount === 0) {
        htmlEl.style.overflow = savedHtmlOverflow;
        lenis?.start();
      }
    };
  }, [locked, lenis]);
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const [lenisState, setLenisState] = useState<Lenis | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const touchOnlyQuery = window.matchMedia(
      "(hover: none) and (pointer: coarse)"
    );

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    reducedMotionQuery.addEventListener("change", onReducedMotionChange);

    if (reducedMotionQuery.matches || touchOnlyQuery.matches) {
      return () => {
        reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
      };
    }

    let cancelled = false;
    let instance: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    import("lenis").then(({ default: LenisCtor }) => {
      if (cancelled) return;

      instance = new LenisCtor({
        autoRaf: false,
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        wheelMultiplier: 0.9,
        prevent: (node: HTMLElement) =>
          node.hasAttribute("data-lenis-prevent") ||
          Boolean(node.closest?.("[data-lenis-prevent]")),
      });

      instance.on("scroll", ScrollTrigger.update);

      tickerCallback = (timeSeconds: number) => {
        instance?.raf(timeSeconds * 1000);
      };

      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
      if (activeScrollLockCount > 0) {
        instance.stop();
      }
      setLenisState(instance);
    });

    return () => {
      cancelled = true;
      reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      gsap.ticker.lagSmoothing(500, 33);
      instance?.destroy();
      setLenisState(null);
    };
  }, []);

  return (
    <ViewportMotionContext.Provider
      value={{ lenis: lenisState, prefersReducedMotion }}
    >
      {children}
    </ViewportMotionContext.Provider>
  );
}
