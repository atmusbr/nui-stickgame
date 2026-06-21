/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Manrope",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      // Cores de tema como string `rgb(var(--x))` SEM <alpha-value>: o parseColor
      // do Tailwind não consegue ler o var(), então a utility base sai limpa
      // (`rgb(var(--main))`) sem a maquinaria --tw-*-opacity — idêntico ao bundle
      // original. Modificadores (`bg-from/90`) ainda funcionam via parse "loose".
      colors: {
        main: "rgb(var(--main))",
        mainText: "rgb(var(--mainText))",
        mainHover: "rgb(var(--mainHover))",
        from: "rgb(var(--from))",
        to: "rgb(var(--to))",
        "accept-letter": "rgb(var(--accept-letter))",
        "accept-background": "rgb(var(--accept-background))",
        "reject-letter": "rgb(var(--reject-letter))",
        "reject-background": "rgb(var(--reject-background))",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
      },
      boxShadow: {
        circle: "0 0 2rem var(--tw-shadow-color)",
      },
    },
  },
  plugins: [],
};
