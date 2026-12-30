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
        /* Atelier Loom & Limestone Primary Tokens */
        canvas: "#F7F5F0",
        surface: "#EFECE4",
        chalk: "#FCFAF6",
        atelier: "#1C1B18",
        atelierSurface: "#272521",
        pine: "#2D4239",
        pineHover: "#21322B",
        sageWash: "#E5ECE8",
        selvedge: "#8B8478",

        /* Harmonized Domain Aliases */
        primary: "#2D4239",
        linen: "#F7F5F0",
        limestone: "#EFECE4",
        umber: "#1F1D1A",
        bark: "#524E47",
        muted: "#69645B",
        hemp: "#DFDAD0",
        hempStrong: "#B5AEA2",
        loam: "#6E5443",
        laurel: "#2C5A43",
        mint: "#CFE0D7",
        pastel: {
          sage: "#E5ECE8",
          rose: "#EFECE4",
          sky: "#DFDAD0",
          lavender: "#EFECE4",
          butter: "#F7F5F0",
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
