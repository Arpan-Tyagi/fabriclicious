"use client";

import { useEffect, useRef, useState } from "react";
import { MacroWeaveLoupe } from "@/components/MacroWeaveLoupe";
import { usePreferencesStore } from "@/store/preferencesStore";
import { formatLengthFromDm } from "@/lib/domain/orderPricing";

interface PdpGalleryProps {
  title: string;
  heroImageUrl: string;
  macroWeaveUrl: string;
  drapeImageUrl: string;
  drapeVideoUrl: string | null;
  usableWidthCm: number;
  gsm: number;
}

type AssetTab = "macro" | "drape" | "scale" | "video";

export function PdpVisualGallery({
  title,
  heroImageUrl,
  macroWeaveUrl,
  drapeImageUrl,
  drapeVideoUrl,
  usableWidthCm,
  gsm,
}: PdpGalleryProps) {
  const [activeTab, setActiveTab] = useState<AssetTab>("macro");
  const videoRef = useRef<HTMLVideoElement | null>(null);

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

  return (
    <div className="space-y-4">
      <div className="aspect-[4/5] w-full bg-[#EFECE4] relative overflow-hidden">
        {activeTab === "macro" && (
          <MacroWeaveLoupe
            imageSrc={macroWeaveUrl || heroImageUrl}
            altText={`${title} — 5500K daylight flat-lay & 4× weave inspection`}
          />
        )}

        {activeTab === "drape" && (
          <div className="w-full h-full relative border border-[#DFDAD0]">
            { }
            <img
              src={drapeImageUrl || heroImageUrl}
              alt={`${title} — natural daylight fall and fold recovery`}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-4 bg-[#FCFAF6]/95 border border-[#DFDAD0] px-3 py-1.5 font-mono text-[11px]">
              Natural Daylight Drape • {gsm} GSM (±5%)
            </div>
          </div>
        )}

        {activeTab === "scale" && (
          <div className="w-full h-full relative border border-[#DFDAD0]">
            { }
            <img
              src={heroImageUrl}
              alt={`${title} — scale and usable width reference`}
              className="w-full h-full object-cover"
            />
            {/* Calibrated Centimeter Scale Overlay Reference */}
            <div className="absolute inset-x-4 bottom-4 bg-[#FCFAF6]/95 border border-[#8B8478] p-3 font-mono text-[11px] space-y-1.5">
              <div className="flex justify-between text-[#1F1D1A] font-medium">
                <span>0 cm</span>
                <span>5 cm</span>
                <span>10 cm (Swatch Scale)</span>
                <span>15 cm</span>
              </div>
              <div className="h-2 border-t border-x border-[#1F1D1A] flex justify-between">
                {Array.from({ length: 16 }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-px bg-[#1F1D1A] ${i % 5 === 0 ? "h-2" : "h-1"}`}
                  />
                ))}
              </div>
              <p className="text-[10px] text-[#524E47]">
                Usable Stitchable Width (Panna): {usableWidthCm} cm (
                {(usableWidthCm / 2.54).toFixed(1)} in) excluding selvedge pin-holes.
              </p>
            </div>
          </div>
        )}

        {activeTab === "video" && drapeVideoUrl && (
          <div className="w-full h-full relative border border-[#DFDAD0] bg-[#1C1B18]">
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
            <div className="absolute bottom-4 left-4 bg-[#1C1B18]/90 text-[#F4F1EA] border border-[#8B8478] px-3 py-1.5 font-mono text-[11px]">
              7s Natural-Light Drape Motion (Audio-Stripped)
            </div>
          </div>
        )}
      </div>

      {/* 4-Asset Selector Strip */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 font-mono text-[11px]">
        <button
          type="button"
          onClick={() => setActiveTab("macro")}
          className={`min-h-[44px] px-2.5 py-2 border text-left transition-colors ${
            activeTab === "macro"
              ? "bg-[#2D4239] text-[#F7F5F0] border-[#2D4239]"
              : "bg-[#FCFAF6] text-[#1F1D1A] border-[#DFDAD0] hover:border-[#8B8478]"
          }`}
        >
          01. 4× Weave
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("drape")}
          className={`min-h-[44px] px-2.5 py-2 border text-left transition-colors ${
            activeTab === "drape"
              ? "bg-[#2D4239] text-[#F7F5F0] border-[#2D4239]"
              : "bg-[#FCFAF6] text-[#1F1D1A] border-[#DFDAD0] hover:border-[#8B8478]"
          }`}
        >
          02. Daylight Drape
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("scale")}
          className={`min-h-[44px] px-2.5 py-2 border text-left transition-colors ${
            activeTab === "scale"
              ? "bg-[#2D4239] text-[#F7F5F0] border-[#2D4239]"
              : "bg-[#FCFAF6] text-[#1F1D1A] border-[#DFDAD0] hover:border-[#8B8478]"
          }`}
        >
          03. cm Scale
        </button>
        {drapeVideoUrl && (
          <button
            type="button"
            onClick={() => setActiveTab("video")}
            className={`min-h-[44px] px-2.5 py-2 border text-left transition-colors ${
              activeTab === "video"
                ? "bg-[#2D4239] text-[#F7F5F0] border-[#2D4239]"
                : "bg-[#FCFAF6] text-[#1F1D1A] border-[#DFDAD0] hover:border-[#8B8478]"
            }`}
          >
            04. Drape Clip
          </button>
        )}
      </div>

      {/* Honest Screen Calibration Disclaimer */}
      <p className="text-xs text-[#69645B] leading-relaxed bg-[#EFECE4] border border-[#DFDAD0] p-3">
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
    <details className="bg-[#FCFAF6] border border-[#DFDAD0] group">
      <summary className="min-h-[52px] px-5 py-3.5 cursor-pointer flex items-center justify-between font-serif text-lg text-[#1F1D1A]">
        <span>How Much Fabric Do I Need? (Usable {usableWidthCm} cm Panna)</span>
        <span className="font-mono text-xs text-[#69645B] group-open:rotate-45 transition-transform duration-150">
          +
        </span>
      </summary>
      <div className="px-5 pb-5 pt-2 border-t border-[#DFDAD0] space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="est-garment"
              className="block font-mono uppercase text-[10px] text-[#69645B] mb-1"
            >
              Garment Silhouette
            </label>
            <select
              id="est-garment"
              value={garmentId}
              onChange={(e) => setGarmentId(e.target.value)}
              className="w-full min-h-[42px] px-3 bg-white border border-[#8B8478] text-xs"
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
              className="block font-mono uppercase text-[10px] text-[#69645B] mb-1"
            >
              Chest / Hip Marker Size
            </label>
            <select
              id="est-size"
              value={sizeTier}
              onChange={(e) =>
                setSizeTier(e.target.value as "S_M" | "L_XL" | "XXL")
              }
              className="w-full min-h-[42px] px-3 bg-white border border-[#8B8478] text-xs"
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
            className="accent-[#2D4239]"
          />
          <span className="text-[#524E47]">
            Cutting on 45° True Bias (+25% diagonal marker allowance)
          </span>
        </label>

        <div className="bg-[#EFECE4] border border-[#DFDAD0] p-3.5 flex items-center justify-between font-mono">
          <span className="text-[#524E47]">
            Recommended cut ({isWidePanna ? "Wide 56–58\" Panna" : "Narrow 44\" Panna"}, incl. shrinkage buffer):
          </span>
          <strong className="text-base text-[#1F1D1A] tabular-nums">
            {formatLengthFromDm(recommendedDm, lengthUnit)}
          </strong>
        </div>
      </div>
    </details>
  );
}
