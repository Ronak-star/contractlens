import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#15171B",
        paper: "#FAFAF8",
        surface: "#FFFFFF",
        muted: "#6B6F76",
        line: "#E4E4E0",
        accent: {
          DEFAULT: "#1F3D3A",
          light: "#E7EEEC",
        },
        risk: {
          high: "#B3261E",
          highBg: "#FBEAE9",
          medium: "#8A5A00",
          mediumBg: "#FDF3DC",
          low: "#2B6E4F",
          lowBg: "#E7F3ED",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      borderRadius: {
        DEFAULT: "8px",
        card: "12px",
      },
    },
  },
  plugins: [],
};

export default config;
