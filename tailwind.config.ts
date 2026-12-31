import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: [
          "var(--font-display)",
          "var(--font-inter)",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        sans: [
          "var(--font-inter)",
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      colors: {
        canvas: "#FBFBFC",
        stage: "#ECECEE",
        silver: "#EFEFF1",
        obsidian: "#08090A",
        graphite: "#0E0F12",
        surface: "#15161A",
        ink: "#0B0B0C",
        muted: "#66666E",
        subtle: "#86868E",
        accent: "#0071E3",
        "accent-dark": "#3291FF",
      },
      boxShadow: {
        studio: "0 30px 80px -24px rgba(0, 0, 0, 0.22)",
        curtain: "0 -40px 100px rgba(0, 0, 0, 0.48)",
        "liquid-light":
          "0 16.5px 36px rgba(0, 0, 0, 0.08), 0 26.4px 55.9px rgba(0, 0, 0, 0.08)",
        "liquid-dark":
          "0 18px 42px rgba(0, 0, 0, 0.45), 0 2px 10px rgba(0, 0, 0, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
