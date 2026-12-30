"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Search, X } from "lucide-react";
import { useScrollLock } from "@/components/providers/SmoothScrollProvider";

interface MacroWeaveLoupeProps {
  imageSrc: string;
  altText?: string;
}

export function MacroWeaveLoupe({
  imageSrc,
  altText = "5500K daylight macro weave view",
}: MacroWeaveLoupeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isTouchZoomOpen, setIsTouchZoomOpen] = useState(false);
  const mousePos = useRef({ x: 0, y: 0 });
  const rafId = useRef<number | null>(null);
  const canvasSize = useRef({ w: 0, h: 0 });

  useScrollLock(isTouchZoomOpen);

  useEffect(() => {
    if (!isTouchZoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsTouchZoomOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isTouchZoomOpen]);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageSrc;
    img.onload = () => {
      imageRef.current = img;
    };
    return () => {
      img.onload = null;
    };
  }, [imageSrc]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvasSize.current = { w: rect.width, h: rect.height };
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
    };

    const observer = new ResizeObserver(syncSize);
    observer.observe(container);
    syncSize();

    return () => observer.disconnect();
  }, []);

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    const { w, h } = canvasSize.current;
    if (!canvas || !img || !w || !h) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: false });
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const ZOOM = 4;
    const LOUPE_RADIUS = 140;

    const mx = mousePos.current.x * dpr;
    const my = mousePos.current.y * dpr;
    const lr = LOUPE_RADIUS * dpr;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, lr, 0, Math.PI * 2);
    ctx.clip();

    // Fill warm limestone backing inside loupe aperture for clean edge sampling
    ctx.fillStyle = "#DDD8CD";
    ctx.fillRect(mx - lr, my - lr, lr * 2, lr * 2);

    // Match CSS `object-cover` aspect-ratio crop & true 4x on-screen magnification
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    const coverScale = Math.max(w / natW, h / natH);
    const visibleSourceW = w / coverScale;
    const visibleSourceH = h / coverScale;
    const cropOffsetX = (natW - visibleSourceW) / 2;
    const cropOffsetY = (natH - visibleSourceH) / 2;

    const sx = cropOffsetX + (mousePos.current.x / w) * visibleSourceW;
    const sy = cropOffsetY + (mousePos.current.y / h) * visibleSourceH;
    const sWidth = (LOUPE_RADIUS * 2) / (ZOOM * coverScale);
    const sHeight = (LOUPE_RADIUS * 2) / (ZOOM * coverScale);

    ctx.drawImage(
      img,
      sx - sWidth / 2,
      sy - sHeight / 2,
      sWidth,
      sHeight,
      mx - lr,
      my - lr,
      lr * 2,
      lr * 2
    );

    // Calibrated pick-glass crosshair reticle
    ctx.strokeStyle = "rgba(247, 245, 240, 0.55)";
    ctx.lineWidth = 1 * dpr;

    ctx.beginPath();
    ctx.moveTo(mx - lr, my);
    ctx.lineTo(mx + lr, my);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(mx, my - lr);
    ctx.lineTo(mx, my + lr);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(mx, my, lr * 0.4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 1.5 * dpr;
    ctx.strokeStyle = "#7A7165";
    ctx.beginPath();
    ctx.arc(mx, my, lr, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
    rafId.current = null;
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse") return;
      const rect = e.currentTarget.getBoundingClientRect();
      mousePos.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
      if (rafId.current === null) {
        rafId.current = requestAnimationFrame(renderFrame);
      }
    },
    [renderFrame]
  );

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse") return;
      setIsHovered(true);
      handlePointerMove(e);
    },
    [handlePointerMove]
  );

  const handlePointerLeave = useCallback(() => {
    setIsHovered(false);
    if (rafId.current !== null) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
    };
  }, []);

  return (
    <>
      <div
        ref={containerRef}
        className="relative w-full h-full overflow-hidden md:cursor-crosshair bg-[#DDD8CD] border border-[#CBC4B5]"
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerMove={handlePointerMove}
      >
        { }
        <img
          src={imageSrc}
          alt={altText}
          crossOrigin="anonymous"
          className="w-full h-full object-cover select-none"
        />

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Desktop fine-pointer hint */}
        <div
          className={`hidden md:inline-flex items-center gap-1.5 absolute bottom-4 left-4 font-mono text-[11px] uppercase tracking-wider text-[#1C1A18] bg-[#EAE6DD]/95 px-3 py-1.5 border border-[#CBC4B5] transition-opacity duration-200 ${
            isHovered ? "opacity-0" : "opacity-100"
          }`}
        >
          <Search className="w-3.5 h-3.5 text-[#5C4D3E]" /> Hover for 4× Pick-Glass Weave
        </div>

        {/* Dedicated Touch & Keyboard 4× Lightbox Trigger (never hijacks mobile scroll) */}
        <button
          type="button"
          onClick={() => setIsTouchZoomOpen(true)}
          className="min-h-[44px] px-3.5 py-2 absolute bottom-4 right-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider bg-[#1C1A18] text-[#E6E2D8] hover:bg-[#5C4D3E] transition-colors"
        >
          <Search className="w-3.5 h-3.5" /> Inspect 4× Weave
        </button>
      </div>

      {isTouchZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="4× Macro Weave Inspection"
          data-lenis-prevent
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsTouchZoomOpen(false);
          }}
          className="fixed inset-0 z-[90] bg-[#1C1A18]/90 flex flex-col p-4 md:p-8"
        >
          <div className="flex items-center justify-between text-[#E6E2D8] pb-4 max-w-4xl w-full mx-auto">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#CBC4B5]">
                4× Macro Grain Inspection (5500K sRGB Daylight)
              </p>
              <p className="text-xs text-[#CBC4B5]">
                Scroll or pinch inside the frame to inspect yarn twist and weave density.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsTouchZoomOpen(false)}
              aria-label="Close macro inspection"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#7A7165] text-[#E6E2D8] hover:bg-[#282522] transition-colors duration-150"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            data-lenis-prevent
            className="flex-1 overflow-auto max-w-4xl w-full mx-auto border border-[#7A7165] bg-[#282522]"
          >
            <img
              src={imageSrc}
              alt={`${altText} — 4× enlarged`}
              crossOrigin="anonymous"
              className="w-[220%] max-w-none h-auto"
            />
          </div>
        </div>
      )}
    </>
  );
}
