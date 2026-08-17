/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        charcoal: {
          950: "#0C0A07",
          900: "#12100B",
          800: "#1A1610",
          700: "#231D15",
          600: "#2D261B",
          500: "#3A3125",
        },
        parchment: {
          100: "#F7F0DC",
          200: "#EDE3C8",
          300: "#DECBA0",
          400: "#C9B384",
        },
        ink: {
          DEFAULT: "#F1EBDA",
          dim: "#C7BFA8",
          faint: "#8C8371",
        },
        bronze: {
          DEFAULT: "#C89A3B",
          light: "#E3BE5C",
          dark: "#8F6C24",
        },
        crimson: {
          DEFAULT: "#9B3A34",
          light: "#C1564C",
          dark: "#6B2621",
        },
        verdigris: {
          DEFAULT: "#4F7B6D",
          light: "#71A390",
          dark: "#365A4F",
        },
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      boxShadow: {
        seal: "0 1px 0 rgba(241,235,218,0.06), 0 8px 24px -8px rgba(0,0,0,0.6)",
        lift: "0 12px 32px -12px rgba(0,0,0,0.55)",
      },
      backgroundImage: {
        grain: "url('/grain.png')",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        shimmer: "shimmer 2.4s linear infinite",
      },
    },
  },
  plugins: [],
};
