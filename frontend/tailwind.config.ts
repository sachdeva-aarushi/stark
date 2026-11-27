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
        serif: ["Georgia", "'Times New Roman'", "serif"],
        sans: ["Manrope", "system-ui", "sans-serif"],
        mono: [
          "'JetBrains Mono'",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      colors: {
        white: "#FFFFFF",
        paper: "#F6F7F8",
        mist: "#EEF1F3",
        ground: "#DDE2E6",
        silver: "#CBD2D7",
        steel: "#9AA5AF",
        slate: {
          DEFAULT: "#3A4352",
          deep: "#232A35",
        },
        ink: "#171C24",
        orange: {
          DEFAULT: "#F26B2A",
          deep: "#D9531A",
          light: "#F8A26B",
        },
        border: "#D5DBE0",
        "border-subtle": "#EEF1F3",
        "border-strong": "#CBD2D7",
        background: "#FFFFFF",
        surface: "#F6F7F8",
        "surface-card": "#FFFFFF",
      },
      boxShadow: {
        slab: "0 1px 2px rgba(23, 28, 36, 0.04), 0 4px 10px rgba(23, 28, 36, 0.03), 0 20px 32px rgba(23, 28, 36, 0.04)",
        "slab-hover": "0 2px 4px rgba(23, 28, 36, 0.05), 0 8px 16px rgba(23, 28, 36, 0.04), 0 28px 44px rgba(23, 28, 36, 0.06)",
        glass: "0 8px 32px 0 rgba(242, 107, 42, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.8)",
      },
      borderRadius: {
        slab: "32px",
        "slab-lg": "40px",
      },
      animation: {
        "float-slow": "float 8s ease-in-out infinite",
        "float-delayed": "float 8s ease-in-out 4s infinite",
        "pulse-subtle": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
