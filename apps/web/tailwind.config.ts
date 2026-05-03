import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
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
      colors: {
        bg: {
          DEFAULT: "#0a0a0a",
          surface: "#141414",
          elevated: "#1c1c1c",
          hover: "#222222",
        },
        edge: {
          DEFAULT: "#262626",
          strong: "#404040",
        },
        ink: {
          DEFAULT: "#fafafa",
          muted: "#a3a3a3",
          dim: "#737373",
        },
        accent: {
          main: "#60a5fa",
          whatif: "#f59e0b",
        },
        risk: {
          high: "#f87171",
          medium: "#fbbf24",
          low: "#4ade80",
        },
      },
    },
  },
  plugins: [],
};

export default config;
