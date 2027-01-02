"use client";

import React from "react";

interface BrandLogoProps {
  className?: string;
  imgClassName?: string;
  variant?: "full" | "horizontal" | "rosette-only" | "stacked";
  theme?: "light" | "dark";
  showTagline?: boolean;
}

export function BrandLogo({
  className = "",
  imgClassName = "",
  variant = "horizontal",
  theme = "light",
  showTagline = false,
}: BrandLogoProps) {
  const isDark = theme === "dark";
  const rosetteSrc = isDark
    ? "/images/logo-rosette-light.svg?v=2"
    : "/images/logo-rosette.svg?v=2";
  const wordmarkColor = isDark ? "text-[#EAE6DD]" : "text-[#1C1A18]";
  const taglineColor = isDark ? "text-[#CBC4B5]" : "text-[#59534B]";

  if (variant === "rosette-only") {
    return (
      <span className={`inline-flex items-center ${className}`}>
        <span className="brand-logo-motion relative shrink-0 inline-flex items-center justify-center transition-transform duration-200 ease-atelier-out hover:rotate-12 motion-reduce:transition-none motion-reduce:hover:rotate-0">
          <img
            src={rosetteSrc}
            alt="Fabriclicious"
            width={40}
            height={40}
            className={imgClassName || "w-9 h-9 object-contain"}
          />
        </span>
      </span>
    );
  }

  if (variant === "stacked") {
    return (
      <span
        className={`group inline-flex flex-col items-center justify-center gap-3 ${className}`}
      >
        <img
          src={rosetteSrc}
          alt=""
          aria-hidden="true"
          width={96}
          height={96}
          className={
            imgClassName ||
            "w-20 h-20 sm:w-24 sm:h-24 object-contain transition-transform duration-200 ease-atelier-out group-hover:rotate-6 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
          }
        />
        <span className="flex flex-col items-center leading-none gap-1.5">
          <span
            className={`font-serif text-3xl sm:text-4xl tracking-[-0.02em] font-normal ${wordmarkColor}`}
          >
            Fabriclicious
          </span>
          <span
            className={`font-mono text-[11px] uppercase tracking-[0.16em] ${taglineColor}`}
          >
            Natural Fabrics · Est. 1984
          </span>
        </span>
      </span>
    );
  }

  return (
    <span className={`group inline-flex items-center gap-2.5 sm:gap-3 ${className}`}>
      <img
        src={rosetteSrc}
        alt=""
        aria-hidden="true"
        width={44}
        height={44}
        className={
          imgClassName ||
          "h-9 w-9 md:h-10 md:w-10 shrink-0 object-contain transition-transform duration-200 ease-atelier-out group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
        }
      />
      <span className="flex flex-col justify-center leading-none">
        <span
          className={`font-serif tracking-[-0.02em] font-normal whitespace-nowrap ${
            showTagline
              ? "text-[1.45rem] sm:text-[1.6rem]"
              : "text-[1.35rem] sm:text-[1.5rem] translate-y-[1px]"
          } ${wordmarkColor}`}
        >
          Fabriclicious
        </span>
        {showTagline && (
          <span
            className={`font-mono text-[11px] uppercase tracking-[0.12em] mt-1 whitespace-nowrap ${taglineColor}`}
          >
            Natural Fabrics · Est. 1984
          </span>
        )}
      </span>
    </span>
  );
}
