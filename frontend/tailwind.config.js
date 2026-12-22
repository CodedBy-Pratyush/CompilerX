/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Simple black and white colours for the CompileX theme.
      // Use them anywhere, e.g. `bg-surface`, `text-muted`, `border-border`.
      colors: {
        bg: "#090a0c",       // page background
        surface: "#0c0d0f",  // navbar, cards, panels
        surface2: "#17181a", // hover / input backgrounds
        border: "#232426",   // borders / dividers
        muted: "#8b8b8f",    // secondary text
        brand: {
          DEFAULT: "#f2f2f2",
          hover: "#ffffff",
          light: "#d4d4d4",
        },
        accent: "#e9e9ea",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 8px 24px rgba(0, 0, 0, 0.35)",
      },
      borderRadius: {
        xl2: "0.5rem",
      },
    },
  },
  plugins: [],
}
