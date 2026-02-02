/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app/frontend/**/*.{js,ts,jsx,tsx}',
    './app/views/**/*.{html,erb}',
  ],
  theme: {
    extend: {
      colors: {
        // Custom map-related colors
        'map-primary': '#4F46E5',
        'map-secondary': '#7C3AED',
        'map-accent': '#06B6D4',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
}
