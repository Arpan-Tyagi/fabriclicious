import React from "react";
import { resolveJournalCoverTheme } from "@/lib/domain/journalCover";

export interface JournalCoverProps {
  slug: string;
  title: string;
  category: string;
  readTime?: string;
  coverImageUrl?: string | null;
  variant?: "featured" | "card" | "hero";
}

export function JournalCover({
  slug,
  title,
  category,
  readTime,
  coverImageUrl,
  variant = "card",
}: JournalCoverProps) {
  const theme = resolveJournalCoverTheme(title, category, slug);
  const src = coverImageUrl || theme.coverImage;
  const isPriority = variant === "hero" || variant === "featured";

  if (variant === "hero") {
    return (
      <figure className="w-full rounded-xl overflow-hidden border border-[#CBC4B5] bg-[#EAE6DD]">
        <div className="relative w-full aspect-[16/9] overflow-hidden bg-[#DDD8CD]">
          <img
            src={src}
            alt={`${title} — ${theme.altSubject}`}
            width={1200}
            height={675}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <figcaption className="border-t border-[#CBC4B5] bg-[#EAE6DD] px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#59534B]">
              <span className="font-medium text-[#1C1A18]">{theme.badgeText}</span>
              <span aria-hidden="true" className="text-[#ACA392]">/</span>
              <span className="tabular-nums text-[#5C4D3E] font-medium">{theme.metricValue}</span>
              {readTime && (
                <>
                  <span aria-hidden="true" className="text-[#ACA392]">/</span>
                  <span className="tabular-nums">{readTime}</span>
                </>
              )}
            </div>
            <p className="font-serif text-base sm:text-lg text-[#1C1A18] leading-snug">
              {theme.takeawayLine}
            </p>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#59534B] shrink-0 sm:border-l sm:border-[#CBC4B5] sm:pl-4">
            Okhla Studio
          </span>
        </figcaption>
      </figure>
    );
  }

  if (variant === "featured") {
    return (
      <figure className="w-full rounded-xl overflow-hidden border border-[#CBC4B5] bg-[#DDD8CD]">
        <div className="relative w-full aspect-[16/9] overflow-hidden bg-[#DDD8CD]">
          <img
            src={src}
            alt={`${title} — ${theme.altSubject}`}
            width={1200}
            height={675}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-cover object-center transition-transform duration-200 ease-atelier-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>

        <figcaption className="border-t border-[#CBC4B5] bg-[#E6E2D8] px-4 py-2.5 flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.12em]">
          <span className="text-[#1C1A18] font-medium truncate">
            {theme.badgeText}
            <span aria-hidden="true" className="mx-2 text-[#ACA392]">/</span>
            <span className="text-[#5C4D3E] tabular-nums">{theme.metricValue}</span>
          </span>
          <span className="text-[#59534B] hidden sm:inline truncate">
            {theme.subtitleTag}
          </span>
        </figcaption>
      </figure>
    );
  }

  return (
    <div className="w-full rounded-lg overflow-hidden border border-[#CBC4B5] bg-[#DDD8CD]">
      <div className="relative w-full aspect-[16/9] overflow-hidden bg-[#DDD8CD]">
        <img
          src={src}
          alt={`${title} — ${theme.altSubject}`}
          width={1200}
          height={675}
          loading={isPriority ? "eager" : "lazy"}
          decoding="async"
          className="w-full h-full object-cover object-center transition-transform duration-200 ease-atelier-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>

      <div className="border-t border-[#CBC4B5] bg-[#E6E2D8] px-3 py-2 flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.08em]">
        <span className="text-[#1C1A18] font-medium truncate">
          {theme.badgeText}
        </span>
        <span className="text-[#5C4D3E] font-medium tabular-nums shrink-0 whitespace-nowrap">
          {theme.metricValue}
        </span>
      </div>
    </div>
  );
}
