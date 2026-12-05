/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#090D16',
        surface: {
          DEFAULT: '#0F1623',
          elevated: '#2A211A',
          hover: '#35271E',
        },
        borderSubtle: '#1E293B',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(0, 0, 0, 0.35), inset 0 1px 0 0 rgba(255, 255, 255, 0.03)',
        glowGreen: '0 0 24px -4px rgba(16, 185, 129, 0.22)',
        glowRed: '0 0 24px -4px rgba(239, 68, 68, 0.22)',
      },
    },
  },
  plugins: [],
};
