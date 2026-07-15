/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        risk: {
          none: "#16a34a",
          low: "#ca8a04",
          medium: "#ea580c",
          high: "#dc2626",
        },
      },
    },
  },
  plugins: [],
};
