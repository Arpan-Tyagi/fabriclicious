import React, { type ReactNode } from "react";
import { Plus } from "lucide-react";

export interface EditorialFaqItem {
  id?: string;
  question: string;
  answer: ReactNode;
  icon?: ReactNode;
  defaultOpen?: boolean;
}

interface EditorialFaqProps {
  eyebrow?: string;
  heading?: string;
  intro?: string;
  items: EditorialFaqItem[];
  className?: string;
  compact?: boolean;
  hideNumbers?: boolean;
}

/**
 * Refined, zero-JS hairline-ruled editorial FAQ accordion.
 * - Uses native semantic <details>/<summary> for instant keyboard support & 100% SSR crawlability.
 * - Single Warm Linen / Hemp ledger rhythm (no nested boxes, no visual clutter).
 * - GPU-only + icon rotation (45deg) honoring prefers-reduced-motion.
 */
export function EditorialFaq({
  eyebrow,
  heading,
  intro,
  items,
  className = "",
  compact = false,
  hideNumbers = false,
}: EditorialFaqProps) {
  return (
    <div className={`space-y-5 ${className}`}>
      {(eyebrow || heading || intro) && (
        <div className="space-y-2">
          {eyebrow && (
            <span className="font-mono text-eyebrow uppercase tracking-[0.14em] text-pine font-medium block">
              {eyebrow}
            </span>
          )}
          {heading && (
            <h2
              className={`font-serif text-[#1C1A18] leading-tight ${
                compact ? "text-fluid-h3" : "text-2xl sm:text-3xl"
              }`}
            >
              {heading}
            </h2>
          )}
          {intro && (
            <p className="font-sans text-sm text-[#544E46] leading-relaxed max-w-[65ch]">
              {intro}
            </p>
          )}
        </div>
      )}

      <div className="border-t border-b border-[#CBC4B5] divide-y divide-[#CBC4B5]">
        {items.map((item, idx) => {
          const indexLabel = String(idx + 1).padStart(2, "0");
          return (
            <details
              key={item.id || item.question}
              open={item.defaultOpen}
              className="group bg-transparent transition-colors duration-150 open:bg-[#EAE6DD]/70"
            >
              <summary className="list-none [&::-webkit-details-marker]:hidden min-h-[56px] px-2 sm:px-3 py-4 cursor-pointer flex items-center justify-between gap-4 hover:bg-[#EAE6DD]/50 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#5C4D3E]">
                <span className="flex items-start sm:items-center gap-3.5 min-w-0">
                  {item.icon ? (
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-[#5C4D3E] mt-0.5 sm:mt-0"
                    >
                      {item.icon}
                    </span>
                  ) : (
                    !hideNumbers && (
                      <span
                        aria-hidden="true"
                        className="font-mono text-[11px] text-[#59534B] tabular-nums tracking-[0.08em] pt-1 sm:pt-0 shrink-0 w-5"
                      >
                        {indexLabel}
                      </span>
                    )
                  )}
                  <span
                    className={`font-serif text-[#1C1A18] group-hover:text-pine transition-colors duration-150 leading-snug ${
                      compact ? "text-lg" : "text-lg sm:text-[1.2rem]"
                    }`}
                  >
                    {item.question}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className="shrink-0 w-7 h-7 rounded-full border border-[#CBC4B5] bg-[#EAE6DD] flex items-center justify-center text-[#5C4D3E] transition-[transform,border-color,background-color] duration-200 ease-atelier-out group-open:rotate-45 group-open:border-[#5C4D3E] group-open:bg-[#5C4D3E] group-open:text-[#EAE6DD] motion-reduce:transition-none"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
                </span>
              </summary>

              <div
                className={`pb-5 pt-0.5 pr-4 sm:pr-10 text-sm text-[#544E46] leading-[1.65] max-w-[65ch] space-y-2.5 ${
                  item.icon
                    ? "pl-9 sm:pl-10"
                    : hideNumbers
                    ? "pl-2 sm:pl-3"
                    : "pl-10 sm:pl-12"
                }`}
              >
                {item.answer}
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
