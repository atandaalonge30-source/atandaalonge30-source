/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./context/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#10231F",
        teal: {
          DEFAULT: "#0F6B5C",
          dark: "#0B5348",
          light: "#E4F1EE",
        },
        amber: {
          DEFAULT: "#F2A93B",
          dark: "#D98F1F",
          light: "#FCEFDA",
        },
        paper: "#F6F4EF",
        muted: "#5B6B67",
        line: "#E1DED4",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        card: "14px",
      },
    },
  },
  plugins: [],
};
