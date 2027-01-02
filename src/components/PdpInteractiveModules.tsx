"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { MacroWeaveLoupe } from "@/components/MacroWeaveLoupe";
import { usePreferencesStore } from "@/store/preferencesStore";
import { formatLengthFromDm } from "@/lib/domain/orderPricing";

interface PdpGalleryProps {
  title: string;
  heroImageUrl: string;
  macroWeaveUrl: string;
  drapeImageUrl: string;
  lifestyleImageUrl?: string | null;
  secondaryLifestyleImageUrl?: string | null;
  tertiaryLifestyleImageUrl?: string | null;
  drapeVideoUrl: string | null;
  usableWidthCm: number;
  gsm: number;
}

type AssetTab =
  | "scale"
  | "macro"
  | "drape"
  | "lifestyle"
  | "lifestyle2"
  | "lifestyle3"
  | "video";

function inferUseCaseLabel(url: string, fallback: string): string {
  const file = url.split("/").pop() || "";
  if (/bed|sheet|quilt|pillow/i.test(file)) return "Bedding";
  if (/decor|cushion|home|sofa/i.test(file)) return "Home";
  if (/dress|skirt|kurta|gown/i.test(file)) return "Dress";
  if (/suit|blazer|coord/i.test(file)) return "Suit";
  if (/shirt|resort|collar|men/i.test(file)) return "Shirt";
  if (/apparel|garment|lookbook/i.test(file)) return "Apparel";
  return fallback;
}

function inferUseCaseCaption(label: string, gsm: number): string {
  switch (label) {
    case "Bedding":
      return `Bedding Use • Sheets & Shams (${gsm} GSM)`;
    case "Home":
      return `Home Use • Soft Furnishings (${gsm} GSM)`;
    case "Dress":
      return `Apparel Use • Dress / Skirt (${gsm} GSM)`;
    case "Suit":
      return `Tailoring Use • Suit / Co-ord (${gsm} GSM)`;
    case "Shirt":
      return `Menswear Use • Shirt / Overshirt (${gsm} GSM)`;
    case "Apparel":
      return `Apparel Use • Garment Drape (${gsm} GSM)`;
    default:
      return `Fabric-in-Use Editorial • ${gsm} GSM (±5%)`;
  }
}

export function PdpVisualGallery({
  title,
  heroImageUrl,
  macroWeaveUrl,
  drapeImageUrl,
  lifestyleImageUrl,
  secondaryLifestyleImageUrl,
  tertiaryLifestyleImageUrl,
  drapeVideoUrl,
  usableWidthCm,
  gsm,
}: PdpGalleryProps) {
  const [activeTab, setActiveTab] = useState<AssetTab>("scale");
  const [landscapeUrls, setLandscapeUrls] = useState<Record<string, boolean>>({});
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const hasMultipleLifestyle = Boolean(
    lifestyleImageUrl && (secondaryLifestyleImageUrl || tertiaryLifestyleImageUrl)
  );
  const label1 = lifestyleImageUrl
    ? inferUseCaseLabel(lifestyleImageUrl, hasMultipleLifestyle ? "Look 1" : "Fabric-in-Use")
    : "Fabric-in-Use";
  const label2 = secondaryLifestyleImageUrl
    ? inferUseCaseLabel(secondaryLifestyleImageUrl, "Look 2")
    : "Look 2";
  const label3 = tertiaryLifestyleImageUrl
    ? inferUseCaseLabel(tertiaryLifestyleImageUrl, "Look 3")
    : "Look 3";

  // Preload alternate gallery frames in the background so tab switches are instant.
  useEffect(() => {
    const urls = [
      heroImageUrl,
      macroWeaveUrl,
      drapeImageUrl,
      lifestyleImageUrl,
      secondaryLifestyleImageUrl,
      tertiaryLifestyleImageUrl,
    ].filter((u): u is string => Boolean(u));
    const unique = Array.from(new Set(urls));
    unique.forEach((url) => {
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        if (img.naturalWidth > img.naturalHeight * 1.1) {
          setLandscapeUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
        }
      };
      img.src = url;
    });
  }, [
    heroImageUrl,
    macroWeaveUrl,
    drapeImageUrl,
    lifestyleImageUrl,
    secondaryLifestyleImageUrl,
    tertiaryLifestyleImageUrl,
  ]);
  const totalTabs =
    3 +
    (lifestyleImageUrl ? 1 : 0) +
    (secondaryLifestyleImageUrl ? 1 : 0) +
    (tertiaryLifestyleImageUrl ? 1 : 0) +
    (drapeVideoUrl ? 1 : 0);
  const gridColsClass =
    totalTabs >= 6
      ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-6"
      : totalTabs === 5
        ? "grid-cols-2 sm:grid-cols-5"
        : "grid-cols-2 sm:grid-cols-4";
  const videoTabNum = String(totalTabs).padStart(2, "0");

  useEffect(() => {
    if (activeTab !== "video" || !videoRef.current) return;
    const videoEl = videoRef.current;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            videoEl.play().catch(() => {});
          } else {
            videoEl.pause();
          }
        }
      },
      { threshold: 0.35 }
    );
    io.observe(videoEl);
    return () => io.disconnect();
  }, [activeTab]);

  const activeUrl =
    activeTab === "lifestyle"
      ? lifestyleImageUrl
      : activeTab === "lifestyle2"
        ? secondaryLifestyleImageUrl
        : activeTab === "lifestyle3"
          ? tertiaryLifestyleImageUrl
          : activeTab === "drape"
            ? drapeImageUrl
            : null;
  const aspectClass =
    activeTab === "scale" || (activeUrl && landscapeUrls[activeUrl])
      ? "aspect-[4/3] max-h-[68vh]"
      : activeTab === "macro"
        ? "aspect-square max-h-[68vh]"
        : "aspect-[4/5] max-h-[70vh]";

  return (
    <div className="space-y-4">
      <div
        className={`w-full ${aspectClass} bg-[#EAE6DD] relative overflow-hidden transition-[aspect-ratio] duration-200`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {activeTab === "macro" && (
            <motion.div
              key="macro"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="w-full h-full"
            >
              <MacroWeaveLoupe
                imageSrc={macroWeaveUrl || heroImageUrl}
                altText={`${title} — 4× Canvas Weave Loupe Macro Tile`}
              />
            </motion.div>
          )}

          {activeTab === "drape" && (
            <motion.div
              key="drape"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="w-full h-full relative border border-[#CBC4B5]"
            >
              <img
                src={drapeImageUrl || heroImageUrl}
                alt={`${title} — natural daylight fall and fold recovery`}
                className="w-full h-full object-contain bg-[#EAE6DD]"
              />
              <div className="absolute bottom-4 left-4 bg-[#EAE6DD]/95 border border-[#CBC4B5] px-3 py-1.5 font-mono text-[11px]">
                Natural Daylight Drape • {gsm} GSM (±5%)
              </div>
            </motion.div>
          )}

          {activeTab === "scale" && (
            <motion.div
              key="scale"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="w-full h-full relative border border-[#CBC4B5]"
            >
              <img
                src={heroImageUrl}
                alt={`${title} — Master Scale Flat-Lay`}
                className="w-full h-full object-contain bg-[#EAE6DD]"
              />
            </motion.div>
          )}

          {activeTab === "lifestyle" && lifestyleImageUrl && (
            <motion.div
              key="lifestyle"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="w-full h-full relative border border-[#CBC4B5]"
            >
              <img
                src={lifestyleImageUrl}
                alt={`${title} — ${label1.toLowerCase()} use-case editorial shot`}
                className="w-full h-full object-contain bg-[#EAE6DD]"
              />
              <div className="absolute bottom-4 left-4 bg-[#EAE6DD]/95 border border-[#CBC4B5] px-3 py-1.5 font-mono text-[11px]">
                {hasMultipleLifestyle
                  ? inferUseCaseCaption(label1, gsm)
                  : `Fabric-in-Use Editorial • ${gsm} GSM (±5%)`}
              </div>
            </motion.div>
          )}

          {activeTab === "lifestyle2" && secondaryLifestyleImageUrl && (
            <motion.div
              key="lifestyle2"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="w-full h-full relative border border-[#CBC4B5]"
            >
              <img
                src={secondaryLifestyleImageUrl}
                alt={`${title} — ${label2.toLowerCase()} use-case editorial shot`}
                className="w-full h-full object-contain bg-[#EAE6DD]"
              />
              <div className="absolute bottom-4 left-4 bg-[#EAE6DD]/95 border border-[#CBC4B5] px-3 py-1.5 font-mono text-[11px]">
                {inferUseCaseCaption(label2, gsm)}
              </div>
            </motion.div>
          )}

          {activeTab === "lifestyle3" && tertiaryLifestyleImageUrl && (
            <motion.div
              key="lifestyle3"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="w-full h-full relative border border-[#CBC4B5]"
            >
              <img
                src={tertiaryLifestyleImageUrl}
                alt={`${title} — ${label3.toLowerCase()} use-case editorial shot`}
                className="w-full h-full object-contain bg-[#EAE6DD]"
              />
              <div className="absolute bottom-4 left-4 bg-[#EAE6DD]/95 border border-[#CBC4B5] px-3 py-1.5 font-mono text-[11px]">
                {inferUseCaseCaption(label3, gsm)}
              </div>
            </motion.div>
          )}

          {activeTab === "video" && drapeVideoUrl && (
            <motion.div
              key="video"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="w-full h-full relative border border-[#CBC4B5] bg-[#1C1A18]"
            >
              <video
                ref={videoRef}
                src={drapeVideoUrl}
                poster={heroImageUrl}
                muted
                playsInline
                loop
                preload="none"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 bg-[#1C1A18]/90 text-[#E6E2D8] border border-[#7A7165] px-3 py-1.5 font-mono text-[11px]">
                7s Natural-Light Drape Motion (Audio-Stripped)
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Asset Selector Strip (balanced grid on mobile & desktop) */}
      <div className={`grid ${gridColsClass} gap-2 font-mono text-[11px]`}>
        <button
          type="button"
          onClick={() => setActiveTab("scale")}
          className={`min-h-[44px] px-2.5 py-2 border text-left whitespace-nowrap active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-150 ${
            activeTab === "scale"
              ? "bg-[#5C4D3E] text-[#E6E2D8] border-[#5C4D3E]"
              : "bg-[#EAE6DD] text-[#1C1A18] border-[#CBC4B5] hover:border-[#7A7165]"
          }`}
        >
          {hasMultipleLifestyle ? "01. Scale" : "01. Master Scale"}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("macro")}
          className={`min-h-[44px] px-2.5 py-2 border text-left whitespace-nowrap active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-150 ${
            activeTab === "macro"
              ? "bg-[#5C4D3E] text-[#E6E2D8] border-[#5C4D3E]"
              : "bg-[#EAE6DD] text-[#1C1A18] border-[#CBC4B5] hover:border-[#7A7165]"
          }`}
        >
          02. 4× Weave
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("drape")}
          className={`min-h-[44px] px-2.5 py-2 border text-left whitespace-nowrap active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-150 ${
            activeTab === "drape"
              ? "bg-[#5C4D3E] text-[#E6E2D8] border-[#5C4D3E]"
              : "bg-[#EAE6DD] text-[#1C1A18] border-[#CBC4B5] hover:border-[#7A7165]"
          }`}
        >
          {hasMultipleLifestyle ? "03. Drape" : "03. Soft Drape"}
        </button>
        {lifestyleImageUrl && (
          <button
            type="button"
            onClick={() => setActiveTab("lifestyle")}
            className={`min-h-[44px] px-2.5 py-2 border text-left whitespace-nowrap active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-150 ${
              activeTab === "lifestyle"
                ? "bg-[#5C4D3E] text-[#E6E2D8] border-[#5C4D3E]"
                : "bg-[#EAE6DD] text-[#1C1A18] border-[#CBC4B5] hover:border-[#7A7165]"
            }`}
          >
            {`04. ${hasMultipleLifestyle ? label1 : "Fabric-in-Use"}`}
          </button>
        )}
        {secondaryLifestyleImageUrl && (
          <button
            type="button"
            onClick={() => setActiveTab("lifestyle2")}
            className={`min-h-[44px] px-2.5 py-2 border text-left whitespace-nowrap active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-150 ${
              totalTabs === 5 ? "col-span-2 sm:col-span-1" : ""
            } ${
              activeTab === "lifestyle2"
                ? "bg-[#5C4D3E] text-[#E6E2D8] border-[#5C4D3E]"
                : "bg-[#EAE6DD] text-[#1C1A18] border-[#CBC4B5] hover:border-[#7A7165]"
            }`}
          >
            {`05. ${label2}`}
          </button>
        )}
        {tertiaryLifestyleImageUrl && (
          <button
            type="button"
            onClick={() => setActiveTab("lifestyle3")}
            className={`min-h-[44px] px-2.5 py-2 border text-left whitespace-nowrap active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-150 ${
              activeTab === "lifestyle3"
                ? "bg-[#5C4D3E] text-[#E6E2D8] border-[#5C4D3E]"
                : "bg-[#EAE6DD] text-[#1C1A18] border-[#CBC4B5] hover:border-[#7A7165]"
            }`}
          >
            {`06. ${label3}`}
          </button>
        )}
        {drapeVideoUrl && (
          <button
            type="button"
            onClick={() => setActiveTab("video")}
            className={`min-h-[44px] px-2.5 py-2 border text-left whitespace-nowrap active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-150 ${
              activeTab === "video"
                ? "bg-[#5C4D3E] text-[#E6E2D8] border-[#5C4D3E]"
                : "bg-[#EAE6DD] text-[#1C1A18] border-[#CBC4B5] hover:border-[#7A7165]"
            }`}
          >
            {videoTabNum}. In-Use Clip
          </button>
        )}
      </div>

      {/* Honest Screen Calibration Disclaimer */}
      <p className="text-xs text-[#59534B] leading-relaxed bg-[#DDD8CD] border border-[#CBC4B5] p-3">
        <strong>5500K sRGB Daylight Calibration Note:</strong> Photographed under
        calibrated 5500K daylight lamps with sRGB profile preservation. OLED and
        True-Tone displays still vary by 5–8% in warmth—for exact bridal or
        suiting shade matching, order a ₹149 credited swatch or request a free
        15-second WhatsApp daylight bolt video below.
      </p>
    </div>
  );
}

const GARMENT_ESTIMATES: Array<{
  id: string;
  label: string;
  wide140Dm: number; // >= 135 cm usable width (54-58")
  narrow110Dm: number; // < 135 cm usable width (44")
}> = [
  { id: "shirt", label: "Full-Sleeve Tailored Shirt / Blouse", wide140Dm: 18, narrow110Dm: 24 },
  { id: "kurta", label: "Knee-Length Straight Kurta", wide140Dm: 23, narrow110Dm: 30 },
  { id: "trouser", label: "Pleated Tailored Trousers", wide140Dm: 16, narrow110Dm: 23 },
  { id: "dress", label: "Midi A-Line / Shirt Dress", wide140Dm: 28, narrow110Dm: 36 },
  { id: "blazer", label: "Single-Breasted Unlined Jacket", wide140Dm: 22, narrow110Dm: 29 },
  { id: "suit", label: "Two-Piece Tailored Suit / Co-ord", wide140Dm: 35, narrow110Dm: 46 },
];

export function GarmentYardageEstimator({
  usableWidthCm,
}: {
  usableWidthCm: number;
}) {
  const { lengthUnit } = usePreferencesStore();
  const [garmentId, setGarmentId] = useState("shirt");
  const [isBiasCut, setIsBiasCut] = useState(false);
  const [sizeTier, setSizeTier] = useState<"S_M" | "L_XL" | "XXL">("S_M");

  const selected =
    GARMENT_ESTIMATES.find((g) => g.id === garmentId) || GARMENT_ESTIMATES[0];
  const isWidePanna = usableWidthCm >= 132;
  const baseDm = isWidePanna ? selected.wide140Dm : selected.narrow110Dm;
  const sizeMult = sizeTier === "S_M" ? 1 : sizeTier === "L_XL" ? 1.15 : 1.3;
  const biasMult = isBiasCut ? 1.25 : 1;
  const recommendedDm = Math.ceil(baseDm * sizeMult * biasMult);

  return (
    <details className="bg-[#EAE6DD] border border-[#CBC4B5] group">
      <summary className="min-h-[52px] px-5 py-3.5 cursor-pointer flex items-center justify-between font-serif text-lg text-[#1C1A18]">
        <span>How Much Fabric Do I Need? (Usable {usableWidthCm} cm Panna)</span>
        <span className="font-mono text-xs text-[#59534B] group-open:rotate-45 transition-transform duration-150">
          +
        </span>
      </summary>
      <div className="px-5 pb-5 pt-2 border-t border-[#CBC4B5] space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="est-garment"
              className="block font-mono uppercase text-[11px] text-[#59534B] mb-1"
            >
              Garment Silhouette
            </label>
            <select
              id="est-garment"
              value={garmentId}
              onChange={(e) => setGarmentId(e.target.value)}
              className="w-full min-h-[42px] px-3 bg-white border border-[#7A7165] text-xs"
            >
              {GARMENT_ESTIMATES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="est-size"
              className="block font-mono uppercase text-[11px] text-[#59534B] mb-1"
            >
              Chest / Hip Marker Size
            </label>
            <select
              id="est-size"
              value={sizeTier}
              onChange={(e) =>
                setSizeTier(e.target.value as "S_M" | "L_XL" | "XXL")
              }
              className="w-full min-h-[42px] px-3 bg-white border border-[#7A7165] text-xs"
            >
              <option value="S_M">XS – M (34&quot;–39&quot; chest)</option>
              <option value="L_XL">L – XL (40&quot;–44&quot; chest, +15%)</option>
              <option value="XXL">XXL+ (45&quot;+ chest, +30%)</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isBiasCut}
            onChange={(e) => setIsBiasCut(e.target.checked)}
            className="accent-[#5C4D3E]"
          />
          <span className="text-[#544E46]">
            Cutting on 45° True Bias (+25% diagonal marker allowance)
          </span>
        </label>

        <div className="bg-[#DDD8CD] border border-[#CBC4B5] p-3.5 flex items-center justify-between font-mono">
          <span className="text-[#544E46]">
            Recommended cut ({isWidePanna ? "Wide 56–58\" Panna" : "Narrow 44\" Panna"}, incl. shrinkage buffer):
          </span>
          <strong className="text-base text-[#1C1A18] tabular-nums">
            {formatLengthFromDm(recommendedDm, lengthUnit)}
          </strong>
        </div>
      </div>
    </details>
  );
}
