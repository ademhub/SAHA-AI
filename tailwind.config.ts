import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          base:     "#000000",
          surface:  "#000000",
          elevated: "#000000",
          hover:    "#000000",
          input:    "#000000",
          sidebar:  "#000000",
        },
        border: {
          subtle:  "rgba(139,148,255,0.12)",
          DEFAULT: "rgba(139,148,255,0.12)",
          strong:  "rgba(139,148,255,0.12)",
          focus:   "rgba(139,148,255,0.12)",
        },
        text: {
          primary:   "#F0F0F8",
          secondary: "#ffffff",
          tertiary:  "#ffffff",
          muted:     "#ffffff",
        },
        accent: {
          indigo:   "#6366F1",
          blue:     "#6366F1",
          violet:   "#8B5CF6",
          lavender: "#A5B4FC",
          glow:     "rgba(99,102,241,0.25)",
          green:    "#34D399",
          pink:     "#F87171",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      boxShadow: {
        glow:      "0 0 30px rgba(99,102,241,0.2)",
        "glow-sm": "0 0 15px rgba(99,102,241,0.12)",
        soft:      "0 2px 8px rgba(0,0,0,0.4)",
        elevated:  "0 8px 32px rgba(0,0,0,0.6)",
        card:      "0 0 0 1px rgba(0, 0, 0, 0.08)",
      },
      animation: {
        breathing:  "breathing 4s ease-in-out infinite",
        "fade-up":  "fadeUp 0.4s cubic-bezier(0.16,1,0.3,1)",
        "fade-in":  "fadeIn 0.3s ease-out",
        shimmer:    "shimmer 2s linear infinite",
        "pulse-dot":"pulseDot 1.5s ease-in-out infinite",
      },
      keyframes: {
        breathing: {
          "0%,100%": { transform: "scale(1)",    opacity: "0.85" },
          "50%":     { transform: "scale(1.04)", opacity: "1" },
        },
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseDot: {
          "0%,100%": { opacity: "0.4", transform: "scale(0.8)" },
          "50%":     { opacity: "1",   transform: "scale(1)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;