import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        meat: {
          50: "#fff4ef",
          100: "#ffe3d6",
          300: "#ff9e78",
          500: "#e8572a",
          600: "#c8431b",
          700: "#9f3315",
          900: "#4a1708",
        },
      },
    },
  },
  plugins: [],
};
export default config;
