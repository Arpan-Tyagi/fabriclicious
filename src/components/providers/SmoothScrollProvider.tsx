"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

let activeScrollLockCount = 0;
let savedHtmlOverflow = "";
let activeLenisInstance: Lenis | null = null;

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
 * weave lightboxes, and mobile sheets. Depends exclusively on `locked` so async
 * Lenis initialization never disturbs overlapping dialog lock counts.
 */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (typeof document === "undefined" || !locked) return;

    const htmlEl = document.documentElement;
    if (activeScrollLockCount === 0) {
      savedHtmlOverflow = htmlEl.style.overflow;
      htmlEl.style.overflow = "hidden";
      activeLenisInstance?.stop();
    }
    activeScrollLockCount += 1;

    return () => {
      activeScrollLockCount = Math.max(0, activeScrollLockCount - 1);
      if (activeScrollLockCount === 0) {
        htmlEl.style.overflow = savedHtmlOverflow;
        activeLenisInstance?.start();
      }
    };
  }, [locked]);
}

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const lastPathnameRef = useRef(pathname);
  const [lenisState, setLenisState] = useState<Lenis | null>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const touchOnlyQuery = window.matchMedia(
      "(hover: none) and (pointer: coarse)"
    );

    let cancelled = false;

    // Recalculate ScrollTrigger start/end offsets once custom webfont metrics settle
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) {
            ScrollTrigger.refresh();
          }
        })
        .catch(() => {});
    }

    if (reducedMotionQuery.matches || touchOnlyQuery.matches) {
      return () => {
        cancelled = true;
      };
    }

    let instance: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    import("lenis").then(({ default: LenisCtor }) => {
      if (cancelled) return;

      instance = new LenisCtor({
        autoRaf: false,
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        wheelMultiplier: 0.9,
        anchors: {
          offset: -112,
        },
        prevent: (node: HTMLElement) =>
          node.hasAttribute("data-lenis-prevent") ||
          Boolean(node.closest?.("[data-lenis-prevent]")),
      });

      activeLenisInstance = instance;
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
      requestAnimationFrame(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelled = true;
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      gsap.ticker.lagSmoothing(500, 33);
      if (activeLenisInstance === instance) {
        activeLenisInstance = null;
      }
      instance?.destroy();
      setLenisState(null);
    };
  }, [prefersReducedMotion]);

  // Reset Lenis momentum & refresh ScrollTrigger coordinates on App Router navigation
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (lastPathnameRef.current === pathname) return;
    lastPathnameRef.current = pathname;

    if (!window.location.hash) {
      if (activeLenisInstance) {
        activeLenisInstance.scrollTo(0, { immediate: true, force: true });
      } else {
        window.scrollTo(0, 0);
      }
    }

    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return (
    <ViewportMotionContext.Provider
      value={{ lenis: lenisState, prefersReducedMotion }}
    >
      {children}
    </ViewportMotionContext.Provider>
  );
}
