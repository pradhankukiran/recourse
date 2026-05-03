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
          DEFAULT: "#f3f4f6",
          surface: "#ffffff",
          elevated: "#ffffff",
          hover: "#e5e7eb",
          tint: "#fafafa",
        },
        edge: {
          DEFAULT: "#0a0a0a",
          strong: "#0a0a0a",
        },
        ink: {
          DEFAULT: "#0a0a0a",
          muted: "#525252",
          dim: "#737373",
        },
        accent: {
          main: "#3b82f6",
          whatif: "#facc15",
        },
        risk: {
          high: "#ef4444",
          medium: "#f59e0b",
          low: "#22c55e",
        },
        category: {
          obligation: "#bfdbfe",
          deadline: "#fde68a",
          notice: "#a5f3fc",
          breach: "#fecaca",
          right: "#bbf7d0",
          termination: "#fecdd3",
          performance: "#e9d5ff",
          other: "#e5e7eb",
        },
      },
      boxShadow: {
        brutal: "4px 4px 0 0 #0a0a0a",
        "brutal-sm": "2px 2px 0 0 #0a0a0a",
        "brutal-lg": "6px 6px 0 0 #0a0a0a",
        "brutal-hover": "5px 5px 0 0 #0a0a0a",
        "brutal-press": "1px 1px 0 0 #0a0a0a",
      },
    },
  },
  plugins: [],
};

export default config;
