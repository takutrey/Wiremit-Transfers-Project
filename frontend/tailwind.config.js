export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      colors: {
        ink: { DEFAULT: "#0f1b33", soft: "#475569" },
        brand: { 50: "#eff5ff", 100: "#dbe8fe", 500: "#2563eb", 600: "#1d4ed8", 700: "#1e40af" },
      },
      boxShadow: { card: "0 1px 2px rgba(15,27,51,.05), 0 1px 3px rgba(15,27,51,.04)" },
    },
  },
  plugins: [],
};
