import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        bg: "#0A0B0E",
        surface: {
          DEFAULT: "#131519",
          2: "#1A1D23",
          3: "#20242C",
        },
        border: {
          DEFAULT: "#23262D",
          strong: "#2E323C",
        },
        ink: {
          DEFAULT: "#EDEEF0",
          muted: "#8D93A0",
          faint: "#5B6070",
        },
        gold: {
          DEFAULT: "#F2A93B",
          soft: "#F7C776",
          dim: "#4A3A1F",
        },
        indigo: {
          DEFAULT: "#6E6BF5",
          soft: "#9C9AFA",
          dim: "#26244D",
        },
        teal: {
          DEFAULT: "#34D8B9",
          dim: "#153A34",
        },
        danger: {
          DEFAULT: "#F0555A",
          dim: "#3A1D1F",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Inter",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      backgroundImage: {
        "signal-gradient": "linear-gradient(90deg, #6E6BF5 0%, #F2A93B 100%)",
        "signal-gradient-soft": "linear-gradient(90deg, rgba(110,107,245,0.15) 0%, rgba(242,169,59,0.15) 100%)",
        "radial-fade": "radial-gradient(60% 60% at 50% 0%, rgba(110,107,245,0.12) 0%, rgba(10,11,14,0) 70%)",
      },
      keyframes: {
        "flow-line": {
          "0%": { backgroundPosition: "0% 0%" },
          "100%": { backgroundPosition: "200% 0%" },
        },
        "pulse-node": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(110,107,245,0.5)" },
          "50%": { boxShadow: "0 0 0 8px rgba(110,107,245,0)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "flow-line": "flow-line 3s linear infinite",
        "pulse-node": "pulse-node 2s ease-in-out infinite",
        "fade-up": "fade-up 0.5s ease-out both",
        shimmer: "shimmer 2s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
