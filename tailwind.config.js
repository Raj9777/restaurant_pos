/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./index.html"
  ],
  theme: {
    extend: {
      colors: {
        "tertiary-container": "#695111",
        "surface-container-high": "#f8e3e2",
        "error-container": "#ffdad6",
        "on-background": "#241918",
        "on-error": "#ffffff",
        "surface-container-low": "#fff0ef",
        "surface-bright": "#fff8f7",
        "surface-container-lowest": "#ffffff",
        "error": "#ba1a1a",
        "on-surface-variant": "#574240",
        "primary": "#77191d",
        "on-primary-container": "#ffb8b3",
        "surface-container-highest": "#f2dedc",
        "on-primary": "#ffffff",
        "on-surface": "#241918",
        "inverse-surface": "#3a2d2d",
        "outline": "#8a716f",
        "outline-variant": "#ddc0bd",
        "surface-tint": "#a43a3a",
        "surface": "#fff8f7",
        "surface-variant": "#f2dedc",
        "surface-dim": "#ead5d4",
        "surface-container": "#fee9e7",
        "background": "#fff8f7",
        "secondary-container": "#fdc175",
        "secondary": "#815512",
        "primary-container": "#973131",
        "on-secondary-container": "#784d09",
        "on-secondary": "#ffffff"
      },
      spacing: {
        "gutter": "16px",
        "margin-page": "24px",
        "sidebar-width": "320px",
        "touch-target-min": "48px",
        "base": "8px"
      },
      fontFamily: {
        "display-price": ["Inter", "sans-serif"],
        "mono-data": ["JetBrains Mono", "monospace"],
        "headline-md": ["Work Sans", "sans-serif"],
        "headline-lg": ["Work Sans", "sans-serif"],
        "label-caps": ["Inter", "sans-serif"],
        "body-md": ["Inter", "sans-serif"],
        "table-number": ["Work Sans", "sans-serif"],
        "body-lg": ["Inter", "sans-serif"]
      }
    },
  },
  plugins: [],
}