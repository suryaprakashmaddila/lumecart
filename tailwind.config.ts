import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas)",
        foreground: "var(--foreground)",
        muted: "var(--muted)",
        accent: "var(--accent)",
        line: "var(--line)",
        card: "var(--card)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
      },
      boxShadow: {
        soft: "0 20px 60px rgba(0, 0, 0, 0.18)",
        glow: "0 0 0 1px rgba(255,255,255,0.06), 0 18px 80px rgba(255,107,44,0.18)",
      },
      backgroundImage: {
        "hero-radial":
          "radial-gradient(circle at top right, rgba(255, 138, 76, 0.22), transparent 34%), radial-gradient(circle at bottom left, rgba(124, 231, 255, 0.18), transparent 30%)",
      },
    },
  },
  plugins: [],
};
export default config;
