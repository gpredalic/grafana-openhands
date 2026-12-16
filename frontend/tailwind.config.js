/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Nunito", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        bento: "26px",
        bentoLg: "28px",
        bentoSm: "22px",
        tile: "18px",
        track: "999px",
      },
      boxShadow: {
        // populated from CSS custom properties so the theme switch is instant
        surface: "var(--shadow-raised)",
        surfaceSm: "var(--shadow-raised-sm)",
        inset: "var(--shadow-inset)",
        insetSm: "var(--shadow-inset-sm)",
        press: "var(--shadow-press)",
      },
      spacing: { gutter: "22px" },
    },
  },
  plugins: [],
};
