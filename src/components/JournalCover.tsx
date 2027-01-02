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
      <figure className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-[#CBC4B5] bg-[#DDD8CD]">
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

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(28,26,24,0.58)_0%,rgba(28,26,24,0.06)_26%,rgba(28,26,24,0.16)_52%,rgba(28,26,24,0.90)_100%)] pointer-events-none"
        />

        <div className="absolute top-3 left-3 right-3 sm:top-5 sm:left-5 sm:right-5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.14em]">
          <span className="px-2.5 sm:px-3 py-1 rounded-full bg-[#1C1A18]/90 text-[#E6E2D8] border border-[#E6E2D8]/25 font-medium whitespace-nowrap">
            {theme.badgeText}
          </span>
          <span className="px-2.5 sm:px-3 py-1 rounded-full bg-[#EAE6DD]/95 text-[#1C1A18] border border-[#CBC4B5] font-medium tabular-nums whitespace-nowrap">
            {theme.metricValue}
          </span>
        </div>

        <figcaption className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 text-[#E6E2D8] drop-shadow-[0_1px_2px_rgba(28,26,24,0.75)]">
          <div className="space-y-1 max-w-xl">
            <p className="font-serif text-base sm:text-2xl leading-snug">
              {theme.takeawayLine}
            </p>
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.1em] text-[#EAE6DD]">
              {theme.subtitleTag}
              {readTime ? ` · ${readTime}` : ""}
            </p>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#EAE6DD] shrink-0">
            Okhla Cutting Studio
          </span>
        </figcaption>
      </figure>
    );
  }

  return (
    <div
      className={`relative w-full aspect-[16/9] overflow-hidden border border-[#CBC4B5] bg-[#DDD8CD] ${
        variant === "featured" ? "rounded-xl" : "rounded-lg"
      }`}
    >
      <img
        src={src}
        alt={`${title} — ${theme.altSubject}`}
        width={1200}
        height={675}
        loading={isPriority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={isPriority ? "high" : undefined}
        className="w-full h-full object-cover object-center transition-transform duration-200 ease-atelier-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />

      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${
          variant === "featured"
            ? "bg-[linear-gradient(to_bottom,rgba(28,26,24,0.56)_0%,rgba(28,26,24,0.06)_28%,rgba(28,26,24,0.20)_54%,rgba(28,26,24,0.92)_100%)]"
            : "bg-[linear-gradient(to_bottom,rgba(28,26,24,0.54)_0%,rgba(28,26,24,0.05)_30%,rgba(28,26,24,0.18)_58%,rgba(28,26,24,0.92)_100%)]"
        }`}
      />

      <div
        className={`absolute flex items-center justify-between gap-2 font-mono uppercase ${
          variant === "featured"
            ? "top-2.5 left-2.5 right-2.5 sm:top-4 sm:left-4 sm:right-4 text-[9.5px] sm:text-[11px] tracking-[0.08em] sm:tracking-[0.12em]"
            : "top-3 left-3 right-3 text-[10px] tracking-[0.1em]"
        }`}
      >
        <span className="px-2 sm:px-2.5 py-0.5 rounded-full bg-[#1C1A18]/90 text-[#E6E2D8] border border-[#E6E2D8]/25 font-medium whitespace-nowrap">
          {theme.badgeText}
        </span>
        <span className="px-2 sm:px-2.5 py-0.5 rounded-full bg-[#EAE6DD]/95 text-[#1C1A18] border border-[#CBC4B5] font-medium tabular-nums shrink-0 whitespace-nowrap">
          {theme.metricValue}
        </span>
      </div>

      {variant === "featured" ? (
        <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 text-[#E6E2D8] space-y-0.5 sm:space-y-1 drop-shadow-[0_1px_2px_rgba(28,26,24,0.8)]">
          <p className="font-serif text-sm sm:text-lg leading-snug line-clamp-2">
            {theme.takeawayLine}
          </p>
          <p className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.08em] text-[#EAE6DD] truncate">
            {theme.subtitleTag}
          </p>
        </div>
      ) : (
        <p className="absolute bottom-2.5 left-3 right-3 font-mono text-[10px] uppercase tracking-[0.07em] text-[#EAE6DD] truncate drop-shadow-[0_1px_2px_rgba(28,26,24,0.85)]">
          {theme.subtitleTag}
        </p>
      )}
    </div>
  );
}
