/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#F8F7F4",
        ink: "#1E201F",
        muted: "#5C5F5E",
        primary: "#B91C1C",
        "primary-dark": "#991B1B",
        "primary-soft": "#FBEAEA",
        border: "#E4E2DC",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};
