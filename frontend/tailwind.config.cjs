/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        stellar: {
          purple: '#7B3FE4',
          blue: '#00A7E1',
          green: '#0FE29C',
        }
      }
    },
  },
  plugins: [],
}
