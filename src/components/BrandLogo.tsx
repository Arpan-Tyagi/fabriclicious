"use client";

import React from "react";

interface BrandLogoProps {
  className?: string;
  imgClassName?: string;
  variant?: "full" | "horizontal" | "rosette-only" | "stacked";
  theme?: "light" | "dark";
}

export function BrandLogo({
  className = "",
  imgClassName = "",
  variant = "horizontal",
  theme = "light",
}: BrandLogoProps) {
  if (variant === "rosette-only") {
    return (
      <div className={`inline-flex items-center ${className}`}>
        <div className="brand-logo-motion relative shrink-0 flex items-center justify-center cursor-pointer transition-transform duration-200 ease-atelier-out hover:rotate-12">
          <img
            src="/images/logo-rosette.svg"
            alt="Fabriclicious Rosette Emblem"
            className={imgClassName || "w-8 h-8 sm:w-9 sm:h-9 object-contain"}
          />
        </div>
      </div>
    );
  }

  if (variant === "stacked") {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <div className="brand-logo-motion relative shrink-0 flex items-center justify-center cursor-pointer transition-transform duration-200 ease-atelier-out hover:scale-[1.02]">
          <img
            src="/images/logo_logo.svg"
            alt="Fabriclicious"
            className={imgClassName || "w-24 h-24 sm:w-32 sm:h-32 object-contain"}
          />
        </div>
      </div>
    );
  }

  const logoFile =
    theme === "dark"
      ? "/images/logo-horizontal-light.svg"
      : "/images/logo-horizontal.svg";

  const themeClasses =
    theme === "dark"
      ? "opacity-90"
      : "drop-shadow-sm mix-blend-multiply opacity-90";

  return (
    <div className={`inline-flex items-center ${className}`}>
      <div className="brand-logo-motion relative shrink-0 flex items-center justify-center cursor-pointer transition-transform duration-200 ease-atelier-out hover:scale-[1.02]">
        <img
          src={logoFile}
          alt="Fabriclicious - Premium Fabric Store"
          className={
            imgClassName ||
            `h-10 sm:h-12 md:h-14 w-auto max-w-[260px] sm:max-w-[320px] object-contain ${themeClasses}`
          }
        />
      </div>
    </div>
  );
}

