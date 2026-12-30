import type { Config } from "tailwindcss";

const config: Config = {
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        /* Restored Original Warm Linen, Limestone, Umber, Loam & Laurel Palette */
        primary: "#8A7968",
        linen: "#E6E2D8",
        limestone: "#DDD8CD",
        umber: "#1C1A18",
        bark: "#544E46",
        hemp: "#CBC4B5",
        loam: "#8A7968",
        loamInk: "#5C4D3E",
        laurel: "#767E6B",
        laurelInk: "#4A5240",

        /* Harmonized Structural Aliases Mapped to Warm Linen/Loam Scheme */
        canvas: "#E6E2D8",
        surface: "#DDD8CD",
        chalk: "#EAE6DD",
        atelier: "#1C1A18",
        atelierSurface: "#282522",
        pine: "#5C4D3E",
        pineHover: "#1C1A18",
        sageWash: "#D9D2C4",
        selvedge: "#7A7165",
        muted: "#59534B",
        hempStrong: "#ACA392",
        mint: "#C8BCA9",
        pastel: {
          sage: "#767E6B",
          rose: "#DDD8CD",
          sky: "#CBC4B5",
          lavender: "#DDD8CD",
          butter: "#E6E2D8",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        display: "var(--text-display)",
        "fluid-h2": "var(--text-h2)",
        "fluid-h3": "var(--text-h3)",
        "fluid-h4": "var(--text-h4)",
        lead: "var(--text-lead)",
        "fluid-body": "var(--text-body)",
        "fluid-mono": "var(--text-mono)",
        eyebrow: "var(--text-eyebrow)",
      },
      transitionTimingFunction: {
        "atelier-out": "cubic-bezier(0.23, 1, 0.32, 1)",
        "atelier-inout": "cubic-bezier(0.77, 0, 0.175, 1)",
        drawer: "cubic-bezier(0.32, 0.72, 0, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
