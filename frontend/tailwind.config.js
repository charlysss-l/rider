/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        page: "var(--bg)",
        card: "var(--card)",
        ink: "var(--tx)",
        muted: "var(--mut)",
        line: "var(--bd)",

        ok: "var(--ok)",
        "ok-soft": "var(--ok-soft)",
        bad: "var(--bad)",
        "bad-soft": "var(--bad-soft)",
        warn: "var(--warn)",
        "warn-soft": "var(--warn-soft)",
        info: "var(--info)",
        "info-soft": "var(--info-soft)",

        brand: {
          50: "var(--gs)",
          100: "#c8ecd7",
          500: "#00a84f",
          600: "#008f43",
          700: "var(--brand-text)",
        },
      },
      borderRadius: {
        xl: "14px",
        "2xl": "20px",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};
