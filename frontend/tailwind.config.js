/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F0F4FA',
          100: '#DCE5F2',
          200: '#B8C9E5',
          300: '#8DA8D2',
          400: '#5C82BA',
          500: '#3A60A0',
          600: '#2A4A85',
          700: '#1E3A8A',
          800: '#172E6E',
          900: '#0F1F4D',
        },
        ink: {
          50: '#FAFAFA',
          100: '#F4F4F5',
          200: '#E4E4E7',
          300: '#D4D4D8',
          400: '#A1A1AA',
          500: '#71717A',
          600: '#52525B',
          700: '#3F3F46',
          800: '#27272A',
          900: '#18181B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'soft': '0 1px 2px 0 rgb(0 0 0 / 0.04), 0 1px 3px 0 rgb(0 0 0 / 0.06)',
        'panel': '0 4px 16px -2px rgb(15 31 77 / 0.08), 0 2px 4px -2px rgb(15 31 77 / 0.04)',
      },
    },
  },
  plugins: [],
}
